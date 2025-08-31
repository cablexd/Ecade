import express from 'express';
import { ecas, d } from '../data.js';

const router = express.Router();

// Hire an ECA
router.post('/hire-eca', (req, res) => {
    for (let id in ecas) {
        if (ecas[id].free) {
            // return ecaId and wallet address
            return res.json({
                message: 'eca_hired',
                ecaId: id,
                ecaAddress: id
            });
        }
    }

    res.json({ error: 'none_available' });
});

// Record that the user paid the ECA
router.post('/hire-eca-payment', (req, res) => {
    const { txHash, ecaId, gender, duration, bdagAmount } = req.body;
    console.log('amount:', bdagAmount)

    console.log('ecaId:', ecaId)
    if (!ecas[ecaId]) {
        return res.status(400).json({ error: 'Invalid ECA ID' });
    }

    // Save transaction info to the ECA
    ecas[ecaId].lastPaymentTx = txHash;
    ecas[ecaId].paidAmount = bdagAmount;
    ecas[ecaId].free = false;
    ecas[ecaId].duration = duration;

    console.log(`Payment recorded for ECA ${ecaId}: tx ${txHash}, amount ${bdagAmount} BDAG`);

    res.json({ message: 'payment_recorded' });
});

router.post('/emergency', (req, res) => {
    d.emergencyUser = "A user is in trouble! Get to them and help them first to earn BDAG!<br>*location on map"
    res.send("Success")
});

export default router;