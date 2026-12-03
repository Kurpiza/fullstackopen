import { useState, useEffect, useRef } from 'react'
import personService from './services/persons'

const Notification = ({ notification }) => {
  if (notification === null) {
    return null
  }

  return (
    <div className={notification.type}>
      {notification.message}
    </div>
  )
}

const Filter = ({ filter, handleFilterChange }) => {
  return (
    <div>
      filter shown with:
      <input value={filter} onChange={handleFilterChange} />
    </div>
  )
}

const PersonForm = ({
  addPerson,
  newName,
  newNumber,
  handleNameChange,
  handleNumberChange
}) => {
  return (
    <form onSubmit={addPerson}>
      <div>
        name: <input value={newName} onChange={handleNameChange} />
      </div>
      <div>
        number: <input value={newNumber} onChange={handleNumberChange} />
      </div>
      <div>
        <button type="submit">add</button>
      </div>
    </form>
  )
}

const Persons = ({ persons, deletePerson }) => {
  return (
    <div>
      {persons.map(person =>
        <div key={person.id}>
          {person.name} {person.number}{' '}
          <button onClick={() => deletePerson(person.id)}>
            delete
          </button>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [persons, setPersons] = useState([])
  const [newName, setNewName] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [filter, setFilter] = useState('')
  const [notification, setNotification] = useState(null)
  const timer = useRef(null)

  const showNotification = (message, type) => {
    clearTimeout(timer.current)
    setNotification({ message, type })

    timer.current = setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  useEffect(() => {
    personService.getAll().then(initialPersons => {
      setPersons(initialPersons)
    })
  }, [])

  const handleNameChange = (event) => {
    setNewName(event.target.value)
  }

  const handleNumberChange = (event) => {
    setNewNumber(event.target.value)
  }

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
  }

  const addPerson = (event) => {
    event.preventDefault()

    const existingPerson = persons.find(
      person => person.name === newName
    )

    if (existingPerson) {
      const confirmed = window.confirm(
        `${newName} is already added to phonebook, replace the old number with a new one?`
      )

      if (confirmed) {
        const changedPerson = {
          ...existingPerson,
          number: newNumber
        }

        personService
          .update(existingPerson.id, changedPerson)
          .then(returnedPerson => {
            setPersons(current =>
              current.map(person =>
                person.id !== existingPerson.id
                  ? person
                  : returnedPerson
              )
            )

            showNotification(
              `Updated ${returnedPerson.name}`,
              'success'
            )

            setNewName('')
            setNewNumber('')
          })
          .catch(error => {
            if (error.response?.status === 404) {
              showNotification(
                `Information of ${existingPerson.name} has already been removed from server`,
                'error'
              )

              setPersons(current =>
                current.filter(person =>
                  person.id !== existingPerson.id
                )
              )
            } else {
              showNotification(
                error.response?.data?.error || 'Update failed',
                'error'
              )
            }
          })
      }

      return
    }

    const personObject = {
      name: newName,
      number: newNumber
    }

    personService
      .create(personObject)
      .then(returnedPerson => {
        setPersons(current => current.concat(returnedPerson))

        showNotification(
          `Added ${returnedPerson.name}`,
          'success'
        )

        setNewName('')
        setNewNumber('')
      })
      .catch(error => {
        showNotification(
          error.response?.data?.error || 'Adding person failed',
          'error'
        )
      })
  }

  const deletePerson = (id) => {
    const person = persons.find(person => person.id === id)

    if (window.confirm(`Delete ${person.name}?`)) {
      personService
        .remove(id)
        .then(() => {
          setPersons(current =>
            current.filter(person => person.id !== id)
          )

          showNotification(
            `Deleted ${person.name}`,
            'success'
          )
        })
        .catch(error => {
          if (error.response?.status === 404) {
            setPersons(current =>
              current.filter(person => person.id !== id)
            )

            showNotification(
              `${person.name} has already been removed from server`,
              'error'
            )
          } else {
            showNotification('Deleting person failed', 'error')
          }
        })
    }
  }

  const personsToShow = persons.filter(person =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  )

  return (
    <div>
      <h2>Phonebook</h2>

      <Notification notification={notification} />

      <Filter
        filter={filter}
        handleFilterChange={handleFilterChange}
      />

      <h3>Add a new</h3>

      <PersonForm
        addPerson={addPerson}
        newName={newName}
        newNumber={newNumber}
        handleNameChange={handleNameChange}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>

      <Persons
        persons={personsToShow}
        deletePerson={deletePerson}
      />
    </div>
  )
}

export default App
