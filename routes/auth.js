require('dotenv').config()
const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const { v4: uuid } = require('uuid')
const fs = require('fs')


const router = express.Router()
const USERS_FILE = './data/users.json'


const readUsers = () => JSON.parse(fs.readFileSync(USERS_FILE))
const writeUsers = (data) => fs.writeFileSync(USERS_FILE, JSON.stringify(data))

router.post('/register', async (req, res) => {
  try{
  const { email, password,name } = req.body
  if (!email || !password || !name) {
    return res.status(400).json({ message: 'All fields are required' })
  }
  const users = readUsers()

  if (users.find(u => u.email === email)) {
    return res.status(400).json({ message: 'User already exists' })
  }

  const hashed = await bcrypt.hash(password, 10)

  const newUser = {
  id: uuid(),
  email,
  password: hashed,
  role: 'user'
}

users.push(newUser)
writeUsers(users)

const token = jwt.sign(
  { id: newUser.id, email: newUser.email, role: newUser.role },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
)

res.status(201).json({
  message: "User registered successfully",
  token
})

}
catch (error) {
  res.status(500).json({ message: error.message })
}
})

router.post('/login', async (req, res) => {
  try {
  const { email, password } = req.body
  if(!email || !password) return res.status(400).json({ message: 'All fields are required' })
  const users = readUsers()

  const user = users.find(u => u.email === email)
  if (!user) return res.status(401).json({ message: 'Invalid credentials' })

  const isValidPass = await bcrypt.compare(password, user.password)
  if (!isValidPass) return res.status(401).json({ message: 'Invalid credentials' })

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  )

  res.status(200).json({
    message:"User logged in successfully",
     token })
}catch (error) {

  res.status(500).json({ message: error.message })
}
})

module.exports = router
