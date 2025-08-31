import express from 'express'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { ethers } from 'ethers'
import authenticatedRouter from './authenticated.js'
import { JWT_SECRET } from '../data.js'

const router = express.Router()

// In-memory nonce store
const nonces = {}

// Step 1: Request nonce
router.get('/nonce', (req, res) => {
    const { address } = req.query
    if (!address) return res.status(400).json({ error: 'Address required' })

    const nonce = crypto.randomBytes(16).toString('hex')
    nonces[address.toLowerCase()] = nonce
    res.json({ nonce })
})

// Step 2: Login (verify signature)
router.post('/login', express.json(), async (req, res) => {
    const { address, signature } = req.body
    if (!address || !signature) return res.status(400).json({ error: 'Missing params' })

    const nonce = nonces[address.toLowerCase()]
    if (!nonce) return res.status(400).json({ error: 'Nonce not found' })

    try {
        const recoveredAddress = ethers.verifyMessage(`Login nonce: ${nonce}`, signature) // check that it matches
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
            return res.status(401).json({ error: 'Invalid signature' })
        }

        // Signature valid — create JWT
        const token = jwt.sign({ address }, JWT_SECRET, { expiresIn: '1h' })

        // Clear nonce
        delete nonces[address.toLowerCase()]

        res.json({ message: 'Login successful', token })
    } catch (err) {
        console.error(err)
        res.status(500).json({ error: 'Server error' })
    }
})

function authMiddleware(req, res, next) {
    const authHeader = req.headers['authorization']
    if (!authHeader) return res.status(401).json({ error: 'No token provided' })

    const token = authHeader.split(' ')[1] // "Bearer <token>"
    try {
        const payload = jwt.verify(token, JWT_SECRET) // verify signature & expiration
        req.user = payload // store user info (address) in req.user
        req.userId = req.user.address // for convenience
        next() // allow request to continue
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' })
    }
}

router.use('/', authMiddleware, authenticatedRouter)

export default router