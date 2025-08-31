import jwt from "jsonwebtoken"
import { ecas, JWT_SECRET, d } from "./data.js"

export default function setUp(io) {
    io.on("connection", async socket => {
        try {
            const { auth } = socket.handshake.query
            if (!auth) {
                console.log("No token provided, disconnecting socket")
                return socket.disconnect()
            }

            const payload = jwt.verify(auth, JWT_SECRET)
            const userId = payload.address // or whatever you signed into JWT

            console.log("Client connected:", userId)
            ecas[userId] = { free: true }
            console.log("Available ECAs:", ecas)

            const intervalId = setInterval(() => {
                if (ecas[userId]?.free === false) {
                    const someData = { duration: ecas[userId].duration, paidAmount: ecas[userId].paidAmount };
                    socket.emit("jobRequest", someData); // sends to this specific client
                }
                if (d.emergencyUser != null) {
                    socket.emit("emergencyUserUpdate", d.emergencyUser);
                }
            }, 1000)

            socket.on("disconnect", () => {
                clearInterval(intervalId)
                console.info("Client disconnected:", userId)
                delete ecas[userId]
                console.log("Available ECAs:", ecas)
            })
        } catch (err) {
            console.error("Invalid token:", err.message)
            socket.disconnect()
        }
    })
}