import CreateRoutineAndFolder from './CreateRoutine&FolderCard'
import RoutinesAndFolders from './Routine&FolderCard'

const Routines = () => {
    return (
        <div className="routine-wrap">
            <div className="routine-inner-wrap">
                <CreateRoutineAndFolder />
                <RoutinesAndFolders />
            </div>
        </div>
    )
}

export default Routines