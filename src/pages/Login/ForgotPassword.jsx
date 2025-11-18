import { useState } from 'react'
import { account } from '../../services/appwrite.js'
import { useNavigate } from 'react-router-dom'

const ForgotPassword = () => {
    const [email, setEmail] = useState('')
    const navigate = useNavigate()
    
    const handleForgotPassword = async (e) => {
        e.preventDefault()

        try {
            await account.createRecovery(email, `${window.location.origin}/reset-password`)
            alert('Reset link sent to your email!')
        } catch (err) {
            alert('Error sending reset email')
        }
    }

    return (
        <div className="form-wrap">
            <div className="form">
                <form onSubmit={handleForgotPassword}>
                    <h2>Forgot Password?</h2>
                    <input 
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button type="submit">Send Reset Link!</button>
                </form>
                <button onClick={() => navigate('/login')}>Back to login</button>
            </div>
        </div>
    )
}

export default ForgotPassword