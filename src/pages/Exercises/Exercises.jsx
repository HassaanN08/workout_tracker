import React from 'react'
import LibraryCard from '../../mainComponents/ExercisesPageComponents/LibraryCard.jsx'
import ExerciseDetails from './ExerciseDetails.jsx'

const Exercises = () => {
    return (
        <div className="exercise">
            <div className="main">
                <h1 style={{textAlign: 'left', marginBottom: '16px'}}>Exercise</h1>
                <div className="details">
                     <div style={{padding: '24px', display: 'flex',  flexDirection: 'column', borderBottom: 'solid 1px rgb(236, 237, 240)'}}>
                        <ExerciseDetails />                       
                     </div>
                </div>
            </div>
            <LibraryCard />
        </div>
    )
}

export default Exercises