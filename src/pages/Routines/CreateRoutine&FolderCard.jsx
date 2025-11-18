import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ReactModal from 'react-modal'
import RoutineSVG from '../../mainComponents/svgItems/Routine'
import FolderSVG from '../../mainComponents/svgItems/Folder'
import { databases, account, ID } from '../../services/appwrite'
import { MoonLoader } from 'react-spinners'

ReactModal.setAppElement("#root")

const databaseID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const collectionID = import.meta.env.VITE_COLLECTION_ID_FOLDERS;

const CreateRoutineAndFolder = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [folderName, setFolderName] = useState('');
    const [user, setUser] = useState('');

    const openModal = () => {
        setModalOpen(true);
    }

    const closeModal = () => {
        setModalOpen(false);
        setFolderName('');
    }

    const getUser = async () => {
        try {
            const me = await account.get();
            setUser(me);
        } catch (err) {
            console.error(err.message)
        }
    }

    useEffect(() => {
        getUser();
    }, [])

    const handleSubmit = async () => {
        setLoading(true);

        try {
            await databases.createDocument(
                databaseID,
                collectionID,
                ID.unique(),
                {
                    title: folderName,
                    user_id: user?.$id ?? null
                }
            )
            closeModal();
            setFolderName('');
        } catch (err) {
            console.error(err.message)
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{display: 'flex', flexDirection: 'column'}}>
            <div className="my-routine-card">
                <div style={{width: '100%', display: 'flex', flexDirection: 'column'}}>
                    <p style={{marginBottom: '16px', textAlign: 'left'}}>My Routines</p>
                    <div style={{display: 'flex', flexDirection: 'column'}}>
                        <Link to="/create-routine" style={{textDecoration: 'none'}}>
                            <button style={{marginBottom: '16px', height: '45px', width: '280px', cursor: 'pointer'}}>
                                <div className="svg-wrap">
                                    <RoutineSVG stroke='#1780EA'/>
                                </div>
                                <p style={{marginLeft: '8px'}}>New Routine</p>
                            </button>
                        </Link>                      
                        <button style={{marginBottom: '16px', height: '45px', width: '280px', cursor: 'pointer'}} type="button" onClick={openModal}>
                            <div className="svg-wrap">
                                <FolderSVG />
                            </div>
                            <p style={{marginLeft: '8px'}}>New Folder</p>
                        </button>            

                        <ReactModal 
                            isOpen={modalOpen}
                            onRequestClose={closeModal}
                            className="general-modal"
                            overlayClassName="folder-overlay"
                            shouldCloseOnEsc={false}
                            contentLabel="Add Folder"   
                        >
                            <div className="modal-wrap">
                                <div style={{display: 'flex', flexDirection: 'column', WebkitAlignItems: 'center', alignItems: 'center'}}>
                                    <h1 style={{marginBottom: '20px'}}>Create New Folder</h1>
                                    <div className="label" style={{width: '100%'}}>
                                        <input
                                            placeholder="Folder Title"
                                            value={folderName}
                                            onChange={(e) => setFolderName(e.target.value)}
                                            required                                      
                                        />
                                    </div>
                                </div>
                                <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', marginTop: '20px', gap: '20px'}}>
                                    <button type="button" onClick={closeModal} className="cancel-button" style={{display: 'flex', flex: '1 1 0%', cursor: 'pointer'}}>
                                        Cancel
                                    </button>
                                    <button disabled={folderName ? false : true} type="button" onClick={handleSubmit} className="create-folder" style={{backgroundColor: 'rgb(23, 128, 234)', display: 'flex', flex: '1 1 0%', cursor: 'pointer', pointerEvents: 'auto', justifyContent: 'center', color: 'white'}}>
                                        {loading ? "Creating..." : "Create Folder"}
                                    </button>
                                </div>
                            </div>                              
                        </ReactModal>                                    
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CreateRoutineAndFolder