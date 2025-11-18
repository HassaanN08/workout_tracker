import { account } from '../services/appwrite.js'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'

import NavItem from './Nav-Item.jsx'
import RoutineSVG from './svgItems/Routine.jsx'
import ExercisesSVG from './svgItems/Exercises.jsx'
import ProfileSVG from './svgItems/Profile.jsx'
import SettingsSVG from './svgItems/Settings.jsx'
import LogoutSVG from './svgItems/Logout.jsx'
import WorkoutSVG from './svgItems/Workout.jsx'

const Sidebar = () => {

    const navigate = useNavigate()

    const [name, setName] = useState('')

    const getName = async () => {
        const session = await account.get()
        try {
            setName(session.name)
        } catch (err) {
            console.error(err.message)
        }
    }

    useEffect(() => {
        getName()
    }, [])

    const handleLogout = async () => {
        await account.deleteSession('current')
        navigate ('/login')
    }

    return (
        <div className="sidebar-outer-wrap">
            <div className="sidebar-wrap">
                <div className="sidebar-top">
                    <img src="/Noctive-Logo.svg" alt="Logo" />
                </div>
                <div className="sidebar-bottom">
                    <div className="nav-menu">
                        <NavItem itemName="Routines" Icon={RoutineSVG} url="/routines" />
                        <NavItem itemName="Workouts" Icon={WorkoutSVG} url="/workouts" />
                        <NavItem itemName="Exercises" Icon={ExercisesSVG} url="/exercise" />
                        <NavItem itemName="Profile" Icon={ProfileSVG} url="/profile" />
                        <NavItem itemName="Settings" Icon={SettingsSVG} url="/settings" />
                    </div>
                    <div className="logout-bar">
                        <p>{name}</p>
                        <button onClick={handleLogout}><LogoutSVG /></button>
                    </div>
                </div>            
            </div>
        </div>
    )
}

export default Sidebar