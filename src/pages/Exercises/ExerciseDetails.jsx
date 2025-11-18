import { useNavigate, useParams } from "react-router-dom"
import ReactModal from "react-modal";
import { databases, storage } from "../../services/appwrite"
import { useEffect, useState } from 'react'
import { MoonLoader } from "react-spinners";
import DumbbellSVG from "../../mainComponents/svgItems/Dumbbell.jsx"; 
import KebabMenu from "../../mainComponents/KebabMenu.jsx";
import ExclamationCircleSVG from "../../mainComponents/svgItems/ExclamationCircle.jsx";
import CloseIconSVG from "../../mainComponents/svgItems/CloseIcon.jsx";

const projectID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const databaseID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const exerciseCollectionID = import.meta.env.VITE_COLLECTION_ID_EXERCISES;
const bucketID = import.meta.env.VITE_BUCKET_ID;
const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;

ReactModal.setAppElement("#root");

const getFilePreviewUrl = (fileId) => `${endpoint}/storage/buckets/${bucketID}/files/${fileId}/view?project=${projectID}&mode=admin`;

const ExerciseDetails = () => {
    const { id: documentId } = useParams()

    const [exercise, setExercise] = useState(null)
    const [loading, setLoading] = useState(true)
    const [modalOpen, setModalOpen] = useState(false)

    const navigate = useNavigate();

    const openModal = () => {
        setModalOpen(true);
    }

    const closeModal = () => {
        setModalOpen(false);
    }

    const handleDelete = async () => {
        setLoading(true);
        try {
            await databases.deleteDocument(databaseID, exerciseCollectionID, exercise.$id);

            const deletions = [];
            if (exercise.thumbnail_id) deletions.push(storage.deleteFile(bucketID, exercise.thumbnail_id));
            if (exercise.video_id)     deletions.push(storage.deleteFile(bucketID, exercise.video_id));
            if (exercise.image_id)     deletions.push(storage.deleteFile(bucketID, exercise.image_id));

            await Promise.allSettled(deletions);
        } catch (err) {
            console.error(err.message, exercise.$id)
        } finally {
            setLoading(false);
            setModalOpen(false);
            setExercise(null);
            navigate('/exercise');
        }
    }

    useEffect(() => {
        let cancelled = false;

        const fetchExercise = async () => {
            // if there’s no :id (route is /exercise), show the empty state
            if (!documentId) {
            setExercise(null);
            setLoading(false);
            return;
            }

            setLoading(true);
            try {
            const response = await databases.getDocument(
                databaseID,
                exerciseCollectionID,
                documentId
            );
            if (!cancelled) setExercise(response);
            } catch (error) {
            console.error(error.message);
            if (!cancelled) setExercise(null);
            } finally {
            if (!cancelled) setLoading(false);
            }
        };

        fetchExercise();
        return () => { cancelled = true; };
    }, [documentId]);

    if (loading) {
        return <MoonLoader />
    }

    if (!exercise) {
        return (
            <div className="no-exercise">
                <DumbbellSVG />
                <h3 style={{marginTop: '24px'}}>Select Exercise</h3>
                <p style={{color: 'rgb(108, 115, 127)'}}>Click on an exercise to see statistics about it.</p>
            </div>
        )
    } else {
        return (
            <div className="details-inner-wrap">
                <div style={{ gap: '8px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ gap: '8px', display: 'flex', flexDirection: 'row', justifyContent: 'flex-start'}}>
                        <h1 style={{ textAlign: 'left', marginBottom: '16px' }}>{exercise.name}</h1>
                        {exercise.isCustom && (
                            <>
                            <KebabMenu 
                                items={[
                                    {
                                        id: "delete",
                                        label: "Delete Exercise",
                                        icon: <CloseIconSVG />,
                                        onSelect: openModal
                                    }
                                ]}
                                align="end"
                            />
                            <ReactModal 
                                isOpen={modalOpen}
                                onRequestClose={closeModal}
                                className="general-modal"
                                shouldCloseOnOverlayClick={true}
                                shouldCloseOnEsc={true}
                                contentLabel="Delete Exercise"
                            >
                                <div className="modal-wrap">
                                    <div style={{display: 'flex', flexDirection: 'column', WebkitAlignItems: 'center', alignItems: 'center'}}>
                                        <div style={{padding: '20px'}}>
                                           <ExclamationCircleSVG /> 
                                        </div>
                                        <h1 style={{marginBottom: '20px', fontWeight: 'bold', textAlign: 'center'}}>{`Delete '${exercise.name}' Exercise?`}</h1>
                                        <p style={{textAlign: 'left'}}>Are you sure you want to delete this exercise? It'll be gone forever</p>
                                    </div>
                                    <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between', marginTop: '20px', gap: '20px'}}>
                                        <button type="button" onClick={closeModal} className="cancel-button" style={{display: 'flex', flex: '1 1 0%', cursor: 'pointer'}}>
                                            Cancel
                                        </button>
                                        <button type="button" onClick={handleDelete} className="delete-button" style={{backgroundColor: 'rgb(255, 0, 0)', display: 'flex', flex: '1 1 0%', cursor: 'pointer', pointerEvents: 'auto'}}>
                                            Delete Exercise
                                        </button>
                                    </div>
                                </div>
                            </ReactModal>
                            </>                          
                        )}
                    </div>
                    <p style={{textAlign: 'left'}}>Primary Muscle Group: <span style={{color: 'rgb(137, 143, 153)'}}>{exercise.primary_muscle_group}</span></p>
                    {exercise.other_muscles?.length > 0 && (
                        <p style={{textAlign: 'left'}}>Secondary Muscle Group(s): <span style={{color: 'rgb(137, 143, 153)'}}>{exercise.other_muscles.join(', ')}</span></p>
                    )}
                    {exercise.equipment === 'nan' || exercise.equipment === 'none' ?
                    <p style={{textAlign: 'left'}}>Equipment: <span style={{color: 'rgb(137, 143, 153)'}}>None</span></p> :
                    <p style={{textAlign: 'left'}}>Equipment: <span style={{color: 'rgb(137, 143, 153)'}}>{exercise.equipment}</span></p>
                    }
                </div>
                <div className="exercise-media">
                    {exercise.image_id ? 
                        <img style={{objectFit: 'contain'}} src={getFilePreviewUrl(exercise.image_id)} alt="Exercise image" />
                        : exercise.video_id ?
                        <video loop autoPlay playsInline >
                            <source src={getFilePreviewUrl(exercise.video_id)} type="video/mp4" />
                        </video>
                        : <img src="/Noctive-Logo.svg" alt="Logo" />
                    }
                </div>                
            </div>
        )
    }
}

export default ExerciseDetails