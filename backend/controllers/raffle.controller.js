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
        if (title.length > 100) {
            return res.status(400).json({ message: 'Title must be 100 characters or less' });
        }
        if (req.body.maxwinners && (req.body.maxwinners < 1 || req.body.maxwinners > participantLimit)) {
            return res.status(400).json({ message: 'Max winners must be at least 1 and no more than participant limit' });
        }
        if (req.body.maxwinners > participantLimit) {
            return res.status(400).json({ message: 'Max winners cannot exceed participant limit' });
        }
        if (prizeDescription.length > 500) {
            return res.status(400).json({ message: 'Prize description must be 500 characters or less' });
        }
        if (req.body.minimumPurchase && req.body.minimumPurchase < 0) {
            return res.status(400).json({ message: 'Minimum purchase must be at least 0' });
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
        const raffles = await Raffle.find().populate('participants.user', 'firstname middlename lastname email contact').populate('winners', 'firstname middlename lastname email contact');
        res.status(200).json(raffles);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getRaffleById = async (req, res) => {
    try {
        const raffle = await Raffle.findById(req.params.id).populate('participants.user', 'firstname middlename lastname email contact').populate('winners', 'firstname middlename lastname email contact');
        if (!raffle) {
            return res.status(404).json({ message: 'Raffle not found' });
        }
        res.status(200).json(raffle);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const editRaffle = async (req, res) => {
    try {
        const raffle = await Raffle.findById(req.params.id);
        if (!raffle) {
            return res.status(404).json({ message: 'Raffle not found' });
        }
        // Only allow editing if raffle is still active
        if (raffle.status !== 'Active') {
            return res.status(400).json({ message: 'Only active raffles can be edited' });
        }
        if (raffle.drawn) {
            return res.status(400).json({ message: 'Cannot change a raffle after winners were drawn' });
        }
        // Update raffle fields
        const { title, prizeDescription, participantLimit, minimumPurchase, maxwinners, deadline, prizeImage } = req.body;
        if (participantLimit !== undefined && (participantLimit < 10 || !Number.isInteger(participantLimit))) {
            return res.status(400).json({ message: 'Participant limit must be an integer ≥ 10' });
        }
        if (minimumPurchase !== undefined && (minimumPurchase < 0 || isNaN(minimumPurchase))) {
            return res.status(400).json({ message: 'Minimum purchase must be ≥ 0' });
        }
        // Determine the effective participant limit (if admin changes it in this request, use that, otherwise current raffle limit)
        const effectiveLimit = participantLimit !== undefined ? participantLimit : raffle.limit;
        if (maxwinners !== undefined) {
            if (!Number.isInteger(maxwinners) || maxwinners < 1 || maxwinners > effectiveLimit) {
                return res.status(400).json({ message: 'Max winners must be an integer ≥ 1 and ≤ participant limit' });
            }

            // If winners already exist, ensure we don't reduce maxwinners below existing winners count
            const existingWinnersCount = Array.isArray(raffle.winners) ? raffle.winners.length : 0;
            if (existingWinnersCount > maxwinners) {
                return res.status(400).json({ message: 'Max winners cannot be reduced below the number of already selected winners' });
            }
        }
        if (deadline !== undefined && new Date(deadline) <= new Date()) {
            return res.status(400).json({ message: 'Deadline must be a future date' });
        }
        if (participantLimit !== undefined && participantLimit < raffle.participants.length) {
            return res.status(400).json({ message: 'Participant limit cannot be lower than current participants' });
        }
        if (title !== undefined && title.length > 100) {
            return res.status(400).json({ message: 'Title must be ≤ 100 characters' });
        }
        if (prizeDescription !== undefined && prizeDescription.length > 500) {
            return res.status(400).json({ message: 'Prize description must be ≤ 500 characters' });
        }
        if (deadline !== undefined && deadline !== raffle.deadline) {
            // Cancel old job
            await agenda.cancel({ name: 'expire raffle', 'data.raffleId': raffle._id });
            // Schedule new job if deadline is set
            if (deadline) {
                await agenda.schedule(new Date(deadline), 'expire raffle', { raffleId: raffle._id });
            }
            raffle.deadline = deadline;
        }
        if (title !== undefined) raffle.title = title;
        if (prizeDescription !== undefined) raffle.prize.description = prizeDescription;
        if (participantLimit !== undefined) raffle.limit = participantLimit;
        if (minimumPurchase !== undefined) raffle.minimumPurchase = minimumPurchase;
        if (maxwinners !== undefined) raffle.maxwinners = maxwinners;
        if (deadline !== undefined) raffle.deadline = deadline;

        if (prizeImage) {
            const isDataUrl = String(prizeImage).startsWith('data:image/');
            const isCloudinaryUrl = /^https?:\/\/res\.cloudinary\.com\//i.test(String(prizeImage));
            if (isDataUrl) {
            // Delete previous asset and upload new one
            const uploadResult = await cloudinary.uploader.upload(prizeImage, { folder: 'drinkall/raffle_prizes' });
            if (uploadResult.secure_url) {
                try {
                    const imageUrl = raffle.prize.Image || '';
                    if (imageUrl && /^https?:\/\/res\.cloudinary\.com\//i.test(imageUrl)) {
                    const publicId = imageUrl
                        .replace(/^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//i, '')
                        .split('/')
                        .filter(Boolean)
                        .slice(-2)
                        .join('/')
                        .split('.')[0];
                    if (publicId) {
                        await cloudinary.uploader.destroy(publicId).catch(() => {});
                        }
                    }
                } catch {}
            }
            raffle.prize.Image = uploadResult.secure_url;
            } else if (isCloudinaryUrl) {
                // Already transformed URL from Cloudinary; just set it
                raffle.prize.Image = String(prizeImage);
            } else {
                return res.status(400).json({ success: false, message: 'Invalid image format' });
            }
        }

        await raffle.save();
        res.status(200).json(raffle);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}; 

// Public: Get active raffles for users to join
export const getActiveRaffles = async (req, res) => {
    try {
        // Only list raffles that are currently active
        const raffles = await Raffle.find({ status: 'Active' }).sort({ createdAt: -1 });
        res.status(200).json(raffles);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const cancelRaffle = async (req, res) => {
    try {
        // Start a session so we can atomically update raffle participants and mark order raffled
        const session = await mongoose.startSession();
        session.startTransaction();

        const raffle = await Raffle.findById(req.params.id).session(session);
        if (!raffle) {
            await session.abortTransaction();
            session.endSession();
            return res.status(404).json({ message: 'Raffle not found' });
        }
        if (raffle.status !== 'Active') {
            await session.abortTransaction();
            session.endSession();
            return res.status(400).json({ message: 'Only active raffles can be cancelled' });
        }

        // Cancel any scheduled job
        await agenda.cancel({ name: 'expire raffle', 'data.raffleId': raffle._id });

        // Mark related orders as not raffled anymore
        const participantOrderIds = raffle.participants.map(p => String(p.order)).filter(Boolean);
        if (participantOrderIds.length > 0) {
            await Order.updateMany({ _id: { $in: participantOrderIds } }, { $set: { raffled: false } }, { session });
        }

        raffle.status = 'Cancelled';
        await raffle.save({ session });
        await session.commitTransaction();
        session.endSession();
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
                if (order.status === 'Pending' || order.status === 'Cancelled' || order.status === 'Paid') {
                    throw new Error('Only processed orders can be used to join a raffle');
                }
                if( order.createdAt < raffle.createdAt ) {
                    throw new Error('Only orders placed after the raffle was created can be used to join this raffle');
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