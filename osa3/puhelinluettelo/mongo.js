require('dotenv').config()
const mongoose = require('mongoose')

if (process.argv.length !== 3 && process.argv.length !== 5) {
  console.log('Usage: node mongo.js password [name number]')
  process.exit(1)
}

const password = process.argv[2]

const url = new URL(process.env.MONGODB_URI)
url.password = encodeURIComponent(password)

mongoose.set('strictQuery', false)

const personSchema = new mongoose.Schema({
  name: String,
  number: String
})

const Person = mongoose.model('Person', personSchema)

mongoose.connect(url.toString(), { family: 4 })
  .then(() => {
    if (process.argv.length === 3) {
      return Person.find({}).then(persons => {
        console.log('phonebook:')

        persons.forEach(person => {
          console.log(person.name, person.number)
        })
      })
    }

    const person = new Person({
      name: process.argv[3],
      number: process.argv[4]
    })

    return person.save().then(() => {
      console.log(
        `added ${person.name} number ${person.number} to phonebook`
      )
    })
  })
  .catch(error => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(() => {
    return mongoose.connection.close()
  })
