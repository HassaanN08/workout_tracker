import { useState } from 'react'
import { account } from '../../services/appwrite.js'
import { useNavigate } from 'react-router-dom'

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = async (e) => {
        e.preventDefault()

        try {
            await account.createEmailPasswordSession(email, password);
            navigate('/')
        } catch (err) {
            setError(err.message)
        }
    }


    return (
        <div className="form-wrap">
            <div className="form">
                <form onSubmit={handleLogin}>
                    <h2>Login</h2>
                    {error && <p style={{color: "red"}}>{error}</p>}
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>
                </form>
                <div className="other-buttons">
                    <button onClick={() => {navigate('/signup')}}>Sign Up</button>
                    <button onClick={() => {navigate('/forgot-password')}}>Forgot Password?</button>
                </div>
            </div>
        </div>
    )
}

export default Login