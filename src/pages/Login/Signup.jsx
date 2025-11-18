import React from 'react'
import { useState } from 'react'
import { account } from '../../services/appwrite.js'
import { useNavigate } from 'react-router-dom'

const SignUp = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [name, setName] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSignup = async (e) => {
        e.preventDefault()

        try {
            await account.create('unique()', email, password, name)

            await account.createEmailPasswordSession(email, password)

            navigate('/')

        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div className="form-wrap">
            <div className="form">
                <form onSubmit={handleSignup}>
                    <h2>Signup</h2>
                    {error && <p style={{ color:'red' }}>{error}</p>}
                    <input 
                        type="text"
                        placeholder="Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />

                    <input 
                        type="text"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />      

                    <input 
                        type="text"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Signup</button>
                </form>
                <button onClick={() => navigate('/login')}>Back to login</button>
            </div>
        </div>
    )
}

export default SignUp