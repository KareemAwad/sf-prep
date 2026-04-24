require('dotenv').config()

const express = require('express')
const cors = require('cors')
const db = require('./database')

const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const jwksClient = require('jwks-rsa')

const app = express()
const PORT = 3001
const client = jwksClient({jwksUri:`https://${process.env.AUTH0_DOMAIN}/.well-known/jwks.json`})


// Middleware
app.use(cors())
app.use(express.json())

// Your first route
app.get('/api/questions', requireAuth, (req, res) => {
  const questions = db.prepare('SELECT * FROM questions').all()
  res.json(questions)
})

app.post('/api/signup', async (req, res) => {
  const {email, password} = req.body
  if(!email || !password){
    return res.status(400).json({error: 'Email and Password are required.'})
  }

  const existingUser = db.prepare('SELECT id from users WHERE email = ?').get(email)
  if(existingUser){
    return res.status(400).json({error: 'Email already registered'})
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const result = db.prepare(
    'INSERT INTO users (email, password_hash) VALUES (?, ?)'
  ).run(email,passwordHash)

  res.status(201).json({
    message: 'Account created successfully',
    userId: result.lastInsertRowid
  })
})

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' })
  }

  // Find the user
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  // Compare what they typed against the stored hash
  const passwordMatch = await bcrypt.compare(password, user.password_hash)
  if (!passwordMatch) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

// Generate a token
  const token = jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '24h' }
  )

  res.json({
    message: 'Login successful',
    token
  })
})

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

function getKey(header, callback){
  client.getSigningKey(header.kid, (err, key)  => {
    const signingKey = key.getPublicKey()
    callback(null, signingKey)
  })
}

// Middleware to verify JWT
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }

  const token = authHeader.split(' ')[1]
  jwt.verify(token, getKey, {
    audience: process.env.AUTH0_AUDIENCE,
    issuer: `https://${process.env.AUTH0_DOMAIN}/`,
    algorithms: ['RS256']
  }, (err, decoded) => {
    if (err){
      return res.status(401).json({ error: 'Unable to verify token'})
    }
    else{
      req.user = decoded
      next()
    }
  })
}

// Protected route - requires login
app.get('/api/me', requireAuth, (req, res) => {
  res.json({
    message: 'You are authenticated',
    user: req.user
  })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})