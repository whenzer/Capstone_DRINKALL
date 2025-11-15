import Agenda from 'agenda';
import Raffle from '../models/raffle.model.js';
import { drawWinnersService } from '../services/raffle.service.js';

const mongoConnectionString = process.env.MONGO_URI;
const agenda = new Agenda({ db: { address: mongoConnectionString, collection: 'agendaJobs' }, processEvery: '30 seconds' });

agenda.define('expire raffle', async job => {
    const { raffleId } = job.attrs.data;
    try {
        const raffle = await Raffle.findById(raffleId);
        if (raffle && raffle.status === 'Active') {
            raffle.status = 'Completed';
            await raffle.save();
            console.log(`Raffle ${raffleId} has been marked as Completed.`);
            try {
                // Auto-draw winners after marking completed
                await drawWinnersService(raffleId);
                console.log(`Raffle ${raffleId} winners drawn successfully.`);
            } catch (err) {
                console.error(`Error drawing winners for raffle ${raffleId}:`, err);
            }
        }
    } catch (error) {
        console.error(`Error expiring raffle ${raffleId}:`, error);
    }
});

export default agenda;