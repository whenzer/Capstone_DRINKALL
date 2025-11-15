import Raffle from '../models/raffle.model.js';
import mongoose from 'mongoose';
import { generateRaffleWinnerEmailTemplate } from '../config/gen.js';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});


// Draw winners for a raffle idempotently
export async function drawWinnersService(raffleId) {
  if (!raffleId) throw new Error('raffleId required');
  const raffle = await Raffle.findById(raffleId).populate('participants.order').populate('participants.user', 'email firstname middlename lastname');
  if (!raffle) throw new Error('Raffle not found');

  // Ensure raffle is completed and not already drawn
  if (raffle.status !== 'Completed') {
    throw new Error('Raffle is not completed yet');
  }
  if (raffle.drawn) {
    // Already drawn — idempotent.
    return raffle;
  }

  let maxWinners = raffle.maxwinners || 1;
  let uniqueParticipants = new Set(raffle.participants.map(p => String(p.user)));
  if (maxWinners > uniqueParticipants.size) {
    maxWinners = uniqueParticipants.size;
  }
  const participants = raffle.participants || [];
  const winnersSet = new Set();
  console.log(`Drawing up to ${maxWinners} winners from ${participants.length} participants.`);

  // Pick unique winners by user id (business choice). If you want to allow
  // duplicate winners per ticket, sample tickets instead.
  let drawnEntries = [];
  while (winnersSet.size < maxWinners && winnersSet.size < participants.length && drawnEntries.length <= participants.length) {
    const randomIndex = Math.floor(Math.random() * participants.length);
    const userId = String(participants[randomIndex].user._id);
    const order = participants[randomIndex].order;

    if (order.status === 'Cancelled') {
      drawnEntries.push(randomIndex);
      continue;
    }
    winnersSet.add(userId);

    // Send email to winner
    const email = participants[randomIndex].user.email;
    const fullname = `${participants[randomIndex].user.firstname} ${participants[randomIndex].user.middlename ? participants[randomIndex].user.middlename + ' ' : ''}${participants[randomIndex].user.lastname}`;
    const ticket = participants[randomIndex].ticket;
    const raffleTitle = raffle.title;
    const prizeDesc = raffle.prize?.description || 'the raffle prize';
    const emailHtml = generateRaffleWinnerEmailTemplate(fullname, ticket,raffleTitle, prizeDesc, email);

    try {
        await transporter.sendMail({
            from: "DRINKALL - Raffle Winner Notification <no-reply@drinkall.vercel.app>",
            to: email,
            subject: `Congratulations! You won in the raffle!`,
            html: emailHtml
        });
        console.log(`Winner email sent to ${email} for raffle ${raffleId}`);
    } catch (err) {
        console.error(`Error sending winner email to ${email} for raffle ${raffleId}:`, err);
    }

    console.log('Current winners set:', winnersSet);
    if (winnersSet.size >= participants.length) break;
    
  }

  raffle.winners = Array.from(winnersSet);
  raffle.drawn = true;
  await raffle.save();
  return raffle;
}

// Optionally, a convenience wrapper to run draw in a session (left for future)
export async function drawWinnersForRaffle(raffleId) {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const res = await drawWinnersService(raffleId);
    await session.commitTransaction();
    return res;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
}

export default { drawWinnersService, drawWinnersForRaffle };
