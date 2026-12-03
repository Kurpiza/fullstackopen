import { useState, useEffect } from 'react'
import axios from 'axios'

const Weather = ({ country }) => {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(false)

  const coordinates = country.capitalInfo?.latlng
  const latitude = coordinates?.[0]
  const longitude = coordinates?.[1]

  useEffect(() => {
    if (latitude === undefined || longitude === undefined) {
      return
    }

    let active = true

    axios
      .get('https://api.open-meteo.com/v1/forecast', {
        params: {
          latitude,
          longitude,
          current: 'temperature_2m,wind_speed_10m,weather_code',
          wind_speed_unit: 'ms'
        }
      })
      .then(response => {
        if (active) {
          setWeather(response.data.current)
        }
      })
      .catch(() => {
        if (active) {
          setError(true)
        }
      })

    return () => {
      active = false
    }
  }, [latitude, longitude])

  if (latitude === undefined || longitude === undefined) {
    return <p>Weather unavailable</p>
  }

  if (error) {
    return <p>Could not load weather</p>
  }

  if (!weather) {
    return <p>Loading weather...</p>
  }

  const code = weather.weather_code

  let weatherIcon = '☁️'

  if (code === 0) {
    weatherIcon = '☀️'
  } else if (code <= 2) {
    weatherIcon = '🌤️'
  } else if (code >= 71 && code <= 77) {
    weatherIcon = '❄️'
  } else if (code >= 95) {
    weatherIcon = '⛈️'
  } else if (code >= 51) {
    weatherIcon = '🌧️'
  }

  return (
    <div>
      <h2>Weather in {country.capital?.[0]}</h2>

      <p>temperature {weather.temperature_2m} °C</p>

      <div style={{ fontSize: 64 }}>
        {weatherIcon}
      </div>

      <p>wind {weather.wind_speed_10m} m/s</p>
    </div>
  )
}

const Country = ({ country }) => {
  return (
    <div>
      <h1>{country.name.common}</h1>

      <div>capital {country.capital?.join(', ')}</div>
      <div>area {country.area}</div>

      <h2>Languages</h2>

      <ul>
        {Object.values(country.languages || {}).map(language =>
          <li key={language}>{language}</li>
        )}
      </ul>

      <img
        src={country.flags.png}
        alt={`Flag of ${country.name.common}`}
        width="150"
      />

      <Weather
        key={country.cca3 || country.name.common}
        country={country}
      />
    </div>
  )
}

const Countries = ({ countries, showCountry }) => {
  if (countries.length > 10) {
    return <p>Too many matches, specify another filter</p>
  }

  if (countries.length === 0) {
    return <p>No matches</p>
  }

  if (countries.length === 1) {
    return <Country country={countries[0]} />
  }

  return (
    <div>
      {countries.map(country =>
        <div key={country.name.common}>
          {country.name.common}{' '}
          <button onClick={() => showCountry(country)}>
            show
          </button>
        </div>
      )}
    </div>
  )
}

const App = () => {
  const [countries, setCountries] = useState([])
  const [filter, setFilter] = useState('')
  const [selectedCountry, setSelectedCountry] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    axios
      .get('https://studies.cs.helsinki.fi/restcountries/api/all')
      .then(response => {
        setCountries(response.data)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  }, [])

  const handleFilterChange = (event) => {
    setFilter(event.target.value)
    setSelectedCountry(null)
  }

  const showCountry = (country) => {
    setSelectedCountry(country)
    setFilter(country.name.common)
  }

  const countriesToShow = selectedCountry
    ? [selectedCountry]
    : countries.filter(country =>
        country.name.common.toLowerCase()
          .includes(filter.toLowerCase())
      )

  return (
    <div>
      find countries{' '}
      <input value={filter} onChange={handleFilterChange} />

      {loading
        ? <p>Loading countries...</p>
        : error
          ? <p>Could not load countries</p>
          : <Countries
              countries={countriesToShow}
              showCountry={showCountry}
            />
      }
    </div>
  )
}

export default App
