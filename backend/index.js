import express from 'express'
import { createServer } from 'http'
import createError from 'http-errors'
import { Server } from 'socket.io'

import apiRouter from './api/index.js'
import pagesRouter from './pages.js'
import websocket from './websocket.js'

const PORT = 3000
const API_PATH = '/api'

const app = express()
const server = createServer(app)
const io = new Server(server)

app.set('view engine', 'pug')
app.set('views', 'views')

app.use('/', express.static('public'))
app.use('/', express.json()) // for reading json post requests

app.use(API_PATH, apiRouter)
app.use('/', pagesRouter)

app.use((req, res, next) => { // forward 404 to error handler
    next(createError(404))
})

app.use(API_PATH, (err, req, res, next) => { // handle API errors
    const status = err.status ?? 500
    console.error(err)
    res.sendStatus(status)
})

app.use((err, req, res, next) => { // handle page errors
    const status = err.status ?? 500
    res.status(status)

    // set locals
    res.locals.message = err.message
    res.locals.status = status

    if (status === 404) {
        console.warn(`Not found: ${req.path}`)
        res.setTitle(404)
        res.render('errors/not-found')
    } else {
        console.error(err)
        res.setTitle(status)
        res.render('errors/other')
    }
})

server.listen(PORT, () => {
    console.info(`Server listening on port ${PORT}`)
})

websocket(io)

/*
Contract functions:
    1. get user balance
    2. withdraw and hold user balance
    3. transfer held user balance to eca
*/