import { useState } from 'react'
import { account } from '../../services/appwrite.js'
import { useSearchParams } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'

const ResetPassword = () => {
    const [params] = useSearchParams()
    const userId = params.get('userId')
    const secret = params.get('secret')
    const navigate = useNavigate()

    const [password, setPassword] = useState('')
    const [confirm, setConfirm] = useState('')

    const handleResetPassword = async (e) => {
        e.preventDefault()
        if (password != confirm) {
            return alert("Passwords don't match")
        }

        try {
            await account.updateRecovery(userId, secret, password, confirm)
            alert('Password updated successfuly')
            navigate('/login')
        } catch (err) {
            alert("Couldn't reset password")
        }
    }

    return (
        <div className="form-wrap">
            <div className="form">
                <form onSubmit={handleResetPassword}>
                    <h2>Reset Password</h2>
                    <input 
                        type="text"
                        placeholder="New Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <input 
                        type="text"
                        placeholder="Confirm Password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        required
                    />

                    <button type="submit">Reset!</button>
                </form>
            </div>
        </div>
    )
}

export default ResetPassword