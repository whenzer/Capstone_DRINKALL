import Raffle from '../models/raffle.model.js';
import cloudinary from '../config/cloudinary.js';
import agenda from '../config/agenda.js';
import Order from '../models/order.model.js';
import mongoose from 'mongoose';
import { drawWinnersService } from '../services/raffle.service.js';

// Create a new raffle
export const createRaffle = async (req, res) => {
    const { title, prizeDescription, participantLimit } = req.body;
    try {
        
        // image not required
        let prizeImageUrl = '';
        if (req.body.prizeImage) {
            const uploadResult = await cloudinary.uploader.upload(req.body.prizeImage, {
                folder: 'drinkall/raffle_prizes',
                use_filename: true,
                unique_filename: false,
                resource_type: 'image'
            });
            prizeImageUrl = uploadResult.secure_url;
        }
        if (!title || !prizeDescription || !participantLimit) {
            return res.status(400).json({ message: 'All fields are required' });
        }
        if (participantLimit < 10) {
            return res.status(400).json({ message: 'Participant limit must be at least 10' });
        }
        if (req.body.deadline && new Date(req.body.deadline) <= new Date()) {
            return res.status(400).json({ message: 'Deadline must be a future date' });
        }
        
        const payload = {
            title,
            prize: {
                Image: prizeImageUrl,
                description: prizeDescription
            },
            limit: participantLimit,
            deadline: req.body.deadline || null,
            minimumPurchase: req.body.minimumPurchase || 0,
            maxwinners: req.body.maxwinners || 1
        };
        // enforce sensible max winners limit
        if (payload.maxwinners > payload.limit) payload.maxwinners = payload.limit;
        const raffle = await Raffle.create(payload);
        // Schedule a job to pick a winner at the deadline
        if (raffle.deadline) {
            await agenda.schedule(raffle.deadline, 'expire raffle', { raffleId: raffle._id });
        }
        res.status(201).json(raffle);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

export const getRaffles = async (req, res) => {
    try {
        const raffles = await Raffle.find().populate('participants.user', 'name email').populate('winners', 'name email');
        res.status(200).json(raffles);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getRaffleById = async (req, res) => {
    try {
        const raffle = await Raffle.findById(req.params.id).populate('participants.user', 'name email').populate('winners', 'name email');
        if (!raffle) {
            return res.status(404).json({ message: 'Raffle not found' });
        }
        res.status(200).json(raffle);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelRaffle = async (req, res) => {
    try {
        // Start a session so we can atomically update raffle participants and mark order raffled
        const session = await mongoose.startSession();
        session.startTransaction();
        if (!raffle) {
            return res.status(404).json({ message: 'Raffle not found' });
        }
        if (raffle.status !== 'Active') {
            return res.status(400).json({ message: 'Only active raffles can be cancelled' });
        }
        await agenda.cancel({ name: 'expire raffle', 'data.raffleId': raffle._id });
        raffle.status = 'Cancelled';
        await raffle.save();
        res.status(200).json({ message: 'Raffle cancelled successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const joinRaffle = async (req, res) => {
    try {
        // raffle will be scoped and fetched inside the transaction
        const userOrderId = req.body.orderId;
        let entries = parseInt(req.body.entries, 10) || 1;
        if (entries < 1) entries = 1;
        if (!Number.isInteger(entries)) return res.status(400).json({ message: 'Entries must be an integer' });
        // Start a session so we can atomically update raffle participants and mark order raffled
        const session = await mongoose.startSession();
        try {
            // Use withTransaction to let MongoDB retry transient errors such as write conflicts
            const txnOptions = {
                readPreference: 'primary',
                readConcern: { level: 'snapshot' },
                writeConcern: { w: 'majority' }
            };

            let result;
            await session.withTransaction(async () => {
                const raffle = await Raffle.findById(req.params.id).session(session);
                if (!raffle) {
                    throw new Error('Raffle not found');
                }

                // Validate raffle before touching order
                if (raffle.status !== 'Active') {
                    throw new Error('Raffle is not active');
                }

                if (raffle.participants.length >= raffle.limit) {
                    throw new Error('Raffle participant limit reached');
                }

                // Atomically mark order as used for raffle
                const order = await Order.findOneAndUpdate(
                    { _id: userOrderId, raffled: false },
                    { $set: { raffled: true } },
                    { new: true, session }
                );

                if (!order) {
                    throw new Error('Order not found or already used');
                }

                if (order.user.toString() !== req.user._id.toString()) {
                    throw new Error('You can only use your own orders to join a raffle');
                }

                if (order.totalAmount < raffle.minimumPurchase) {
                    throw new Error(`Minimum purchase of ${raffle.minimumPurchase} required to join this raffle`);
                }

                if (entries > 6) {
                    throw new Error('Maximum of 6 entries allowed per order');
                }

                if (raffle.participants.length + entries > raffle.limit) {
                    entries = raffle.limit - raffle.participants.length;
                }

                for (; entries > 0; entries--) {
                    const ticket = `T-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
                    raffle.participants.push({ user: req.user._id, ticket, order: order._id });
                }

                await raffle.save({ session });
                result = { message: 'Successfully joined the raffle' };
            }, txnOptions);

            await session.endSession();
            return res.status(200).json(result);
        } catch (err) {
            // If we started a session, ensure it's properly ended
            try { await session.abortTransaction(); } catch (e) { /* ignore */ }
            try { session.endSession(); } catch (e) { /* ignore */ }

            // Map repeated errors to appropriate HTTP codes
            if (err && err.message) {
                if (err.message.includes('Raffle not found')) return res.status(404).json({ message: err.message });
                if (err.message.includes('Order not found') || err.message.includes('already used')) return res.status(404).json({ message: err.message });
                if (err.message.includes('You can only use your own orders')) return res.status(403).json({ message: err.message });
                if (err.message.includes('Maximum') || err.message.includes('Minimum') || err.message.includes('Raffle is not active') || err.message.includes('participant limit')) return res.status(400).json({ message: err.message });
            }

            return res.status(500).json({ message: err.message });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const drawWinners = async (req, res) => {
    const raffleId = req.params.id;
    try {
        const raffle = await Raffle.findById(raffleId);
        if (!raffle) return res.status(404).json({ message: 'Raffle not found' });
        raffle.status = 'Completed';
        await raffle.save();
        await drawWinnersService(raffleId);
        res.status(200).json({ message: 'Winners drawn successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// drawWinnersService moved to services/raffle.service.js