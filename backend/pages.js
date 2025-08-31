import express from 'express'

const router = express.Router()

router.use((req, res, next) => {
    res.locals = {}
    res.setTitle = (title) => {
        res.locals.title = title
    }

    next()
})

router.get('/', async (req, res) => {
    res.setTitle('Sign In | ECADE')
    res.render('login')
})

router.get('/eca', async (req, res) => {
    res.setTitle('Eca | ECADE')
    res.render('eca')
})

router.get('/eca-hired', async (req, res) => {
    res.setTitle('Eca Hired | ECADE')
    res.render('eca-hired')
})

router.get('/hire-eca', async (req, res) => {
    res.setTitle('Hire Eca | ECADE')
    res.render('hire-eca')
})

router.get('/home', async (req, res) => {
    res.setTitle('Home | ECADE')
    res.render('home')
})

export default router

/*
    1. Blockchain - logging in anonymously
    2. Blockchain - Hiring Ecas and holding user's BDAG
    3. Emergency notification button
*/