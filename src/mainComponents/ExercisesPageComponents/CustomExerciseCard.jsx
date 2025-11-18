import ReactModal from 'react-modal'
import { useState, useEffect } from 'react'
import { databases, storage, account, ID } from '../../services/appwrite';
import Select from 'react-select';
import Cropper from 'react-easy-crop';
import { MoonLoader } from 'react-spinners';

ReactModal.setAppElement('#root')

const databaseID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const exerciseCollectionID = import.meta.env.VITE_COLLECTION_ID_EXERCISES;
const bucketID = import.meta.env.VITE_BUCKET_ID;

/* --------- helpers for cropping --------- */
function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = rej;
    img.crossOrigin = 'anonymous';
    img.src = src;
  });
}

async function getCroppedBlob(imageSrc, cropPx) {
  const img = await loadImage(imageSrc);
  const canvas = document.createElement('canvas');
  const width = Math.max(1, Math.round(cropPx.width));
  const height = Math.max(1, Math.round(cropPx.height));
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    img,
    cropPx.x, cropPx.y, cropPx.width, cropPx.height,
    0, 0, width, height
  );
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9);
  });
}

const CreateCustomExercise = () => {
  const [modalOpen, setModalOpen] = useState(false);
  const [screen, setScreen] = useState('form'); // 'form' | 'crop'

  const [formData, setFormData] = useState({
    name: '',
    type: '',
    equipment: '',
    primary_muscle_group: '',
    other_muscles: []
  });

  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);           // File | null (local)
  const [fileId, setFileId] = useState(null);       // Appwrite file id (after upload)
  const [previewUrl, setPreviewUrl] = useState(null); // blob:... url for preview
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // cropper state
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await account.get();
        setUser(me);
      } catch (err) {
        console.error(`Trouble getting user ID: ${err.message}`);
      }
    })();
  }, []);

  // Revoke blob when preview changes/unmounts
  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const openModal = () => {
    setModalOpen(true);
    setScreen('form');
  };

  const closeModal = () => {
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setModalOpen(false);
    setScreen('form');
    setFile(null);
    setPreviewUrl(null);
    setFileId(null);
    setError('');
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    // clear previous blob URL
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);

    setFile(selectedFile);
    const localUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(localUrl);

    // reset crop state and switch screen
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setScreen('crop');   // <-- this is what shows the cropper
  };

  const handleCropConfirm = async () => {
    if (!previewUrl || !croppedAreaPixels) return;
    const blob = await getCroppedBlob(previewUrl, croppedAreaPixels);
    const croppedFile = new File(
      [blob],
      (file?.name || 'image').replace(/\.(png|jpe?g|webp)$/i, '') + '_cropped.jpg',
      { type: 'image/jpeg' }
    );

    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    const newUrl = URL.createObjectURL(croppedFile);
    setFile(croppedFile);
    setPreviewUrl(newUrl);
    setScreen('form');
  };

  const cancelCrop = () => {
    // user cancels cropping: discard the selection and go back to form without an image
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setScreen('form');
  };

  const removeImage = () => {
    // remove current local preview image (optional image feature)
    if (previewUrl?.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
  };

  const uploadFile = async () => {
    if (!file) return null; // optional image: nothing to upload
    setLoading(true);
    try {
      const res = await storage.createFile(bucketID, ID.unique(), file);
      setFileId(res.$id);
      return res.$id;
    } catch (err) {
      setError(`Upload failed: ${err.message}`);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const deleteFile = async () => {
    if (!fileId) return;
    try {
      await storage.deleteFile(bucketID, fileId);
    } catch (err) {
      console.error('Problem deleting file: ', err.message);
    }
  };

  const createDocument = async (uploadedId) => {
    try {
      await databases.createDocument(
        databaseID,
        exerciseCollectionID,
        ID.unique(),
        {
          name: formData.name,
          type: formData.type,
          equipment: formData.equipment,
          primary_muscle_group: formData.primary_muscle_group,
          other_muscles: formData.other_muscles,
          thumbnail_id: uploadedId ?? null,
          image_id: uploadedId ?? null,
          user_id: user?.$id ?? null,
          isCustom: true
        }
      );
    } catch (err) {
      console.error(err.message);
      // roll back uploaded file if doc creation fails
      await deleteFile();
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const uploadedId = await uploadFile(); // may be null if no image
      await createDocument(uploadedId);
      closeModal();
    } catch (err) {
      alert(`Error adding exercise: ${err.message || err}`);
    }
  };

  const handleCancel = async (e) => {
    e.preventDefault();
    // if we already uploaded (fileId set) then delete from bucket, otherwise just close
    try {
      await deleteFile();
    } catch (err) {
      console.error(err.message);
    } finally {
      closeModal();
    }
  };

  return (
    <>
      <button className="create-custom-exercise" type="button" onClick={openModal}>
        + Create Exercise
      </button>

      <ReactModal
        isOpen={modalOpen}
        onRequestClose={closeModal}
        className="exercise-modal"
        overlayClassName="exercise-overlay"
        shouldCloseOnOverlayClick={false}
        shouldCloseOnEsc={false}
        contentLabel={screen === 'crop' ? 'Crop Image' : 'Add Custom Exercise'}
      >
        <div className="modal-wrap" style={{height: '90vh'}}>
          <div className="modal-header">
            <h2>{screen === 'crop' ? 'Crop Image' : 'Create Exercise'}</h2>
            <button onClick={handleCancel}>x</button>
          </div>

          {screen === 'crop' ? (
            <div className="cropper-screen">
              <div
                className="cropper-wrap"
                style={{
                  position: 'relative',
                  width: 'min(90vw, 420px)',
                  height: 420,
                  background: '#111',
                  borderRadius: 12,
                  overflow: 'hidden',
                  margin: '0 auto',
                }}
              >
                <Cropper
                  image={previewUrl}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
                />
              </div>

              <div
                className="crop-actions"
                style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16, justifyContent: 'center' }}
              >
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  aria-label="Zoom"
                  style={{ width: 240 }}
                />
                <button type="button" onClick={handleCropConfirm}>
                  Use Crop
                </button>
                <button type="button" onClick={cancelCrop}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <form className="create-exercise-form" onSubmit={handleSubmit}>
              <div className="image-upload">
                <label htmlFor="file-upload" style={{ cursor: 'pointer' }}>
                  <div className="ex-image">
                    {!file ? (
                      <img src="/Noctive-Logo.svg" alt="logo" />
                    ) : (
                      <img src={previewUrl} alt="Preview" />
                    )}
                  </div>
                </label>

                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <label htmlFor="file-upload" style={{ cursor: 'pointer', color: 'rgb(23, 128, 234)' }}>
                    Add Image
                  </label>
                  {file && (
                    <button type="button" onClick={removeImage} aria-label="Remove image">
                      Remove
                    </button>
                  )}
                </div>

                <input
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                  accept="image/png, image/jpeg, image/webp"
                  style={{ display: 'none' }}
                />
                {error && <p style={{ color: 'red' }}>{error}</p>}
              </div>

              <div className="label">
                <input
                  placeholder="Exercise Name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>

              {/* Exercise Type */}
              <div className="label">
                <label htmlFor="type">Exercise Type</label>
                <Select
                  inputId="type"
                  className="basic-single"
                  classNamePrefix="select"
                  options={[
                    { value: 'Weight Reps', label: 'Weight Reps' },
                    { value: 'Reps Only', label: 'Reps Only' },
                    { value: 'Weighted Bodyweight', label: 'Weighted Bodyweight' },
                    { value: 'Assisted Bodyweight', label: 'Assisted Bodyweight' },
                    { value: 'Duration', label: 'Duration' },
                    { value: 'Weight & Duration', label: 'Weight & Duration' },
                    { value: 'Distance & Duration', label: 'Distance & Duration' },
                  ]}
                  value={formData.type ? { value: formData.type, label: formData.type } : null}
                  onChange={(selected) => setFormData({ ...formData, type: selected.value })}
                  placeholder="Select"
                />
              </div>

              {/* Equipment */}
              <div className="label">
                <label htmlFor="equipment">Equipment</label>
                <Select
                  inputId="equipment"
                  className="basic-single"
                  classNamePrefix="select"
                  options={[
                    { value: 'None', label: 'None' },
                    { value: 'Barbell', label: 'Barbell' },
                    { value: 'Dumbbell', label: 'Dumbbell' },
                    { value: 'Kettlebell', label: 'Kettlebell' },
                    { value: 'Plate', label: 'Plate' },
                    { value: 'Resistance band', label: 'Resistance band' },
                    { value: 'Suspension', label: 'Suspension' },
                    { value: 'Trapbar', label: 'Trapbar' },
                    { value: 'Other', label: 'Other' },
                  ]}
                  value={formData.equipment ? { value: formData.equipment, label: formData.equipment } : null}
                  onChange={(selected) => setFormData({ ...formData, equipment: selected.value })}
                  placeholder="Select"
                />
              </div>

              {/* Primary Muscle Group */}
              <div className="label">
                <label htmlFor="primary-muscle">Primary Muscle Group</label>
                <Select
                  inputId="primary-muscle"
                  className="basic-single"
                  classNamePrefix="select"
                  options={[
                    { value: 'Abdominals', label: 'Abdominals' },
                    { value: 'Shoulders', label: 'Shoulders' },
                    { value: 'Biceps', label: 'Biceps' },
                    { value: 'Triceps', label: 'Triceps' },
                    { value: 'Forearms', label: 'Forearms' },
                    { value: 'Quadriceps', label: 'Quadriceps' },
                    { value: 'Hamstrings', label: 'Hamstrings' },
                    { value: 'Calves', label: 'Calves' },
                    { value: 'Glutes', label: 'Glutes' },
                    { value: 'Abductors', label: 'Abductors' },
                    { value: 'Adductors', label: 'Adductors' },
                    { value: 'Lats', label: 'Lats' },
                    { value: 'Lower Back', label: 'Lower Back' },
                    { value: 'Upper back', label: 'Upper back' },
                    { value: 'Chest', label: 'Chest' },
                    { value: 'Cardio', label: 'Cardio' },
                    { value: 'Neck', label: 'Neck' },
                    { value: 'Full Body', label: 'Full Body' },
                    { value: 'Other', label: 'Other' },
                  ]}
                  value={
                    formData.primary_muscle_group
                      ? { value: formData.primary_muscle_group, label: formData.primary_muscle_group }
                      : null
                  }
                  onChange={(selected) => setFormData({ ...formData, primary_muscle_group: selected.value })}
                  placeholder="Select"
                />
              </div>

              {/* Other Muscles (Multi-Select) */}
              <div className="label">
                <label htmlFor="other-muscles">Other Muscles</label>
                <Select
                  inputId="other-muscles"
                  className="basic-multi-select"
                  classNamePrefix="select"
                  isMulti
                  options={[
                    { value: 'Abdominals', label: 'Abdominals' },
                    { value: 'Shoulders', label: 'Shoulders' },
                    { value: 'Biceps', label: 'Biceps' },
                    { value: 'Triceps', label: 'Triceps' },
                    { value: 'Forearms', label: 'Forearms' },
                    { value: 'Quadriceps', label: 'Quadriceps' },
                    { value: 'Hamstrings', label: 'Hamstrings' },
                    { value: 'Calves', label: 'Calves' },
                    { value: 'Glutes', label: 'Glutes' },
                    { value: 'Abductors', label: 'Abductors' },
                    { value: 'Adductors', label: 'Adductors' },
                    { value: 'Lats', label: 'Lats' },
                    { value: 'Lower Back', label: 'Lower Back' },
                    { value: 'Upper back', label: 'Upper back' },
                    { value: 'Chest', label: 'Chest' },
                    { value: 'Cardio', label: 'Cardio' },
                    { value: 'Neck', label: 'Neck' },
                    { value: 'Full Body', label: 'Full Body' },
                    { value: 'Other', label: 'Other' },
                  ]}
                  value={formData.other_muscles.map((muscle) => ({ value: muscle, label: muscle }))}
                  onChange={(selectedOptions) =>
                    setFormData({
                      ...formData,
                      other_muscles: selectedOptions.map((opt) => opt.value),
                    })
                  }
                  placeholder="Select"
                />
              </div>

              <div className="submit-button">
                <button type="submit" disabled={loading}>
                  {loading ? <MoonLoader /> : 'Create Exercise'}
                </button>
              </div>
            </form>
          )}
        </div>
      </ReactModal>
    </>
  );
};

export default CreateCustomExercise