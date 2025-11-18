import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import CreateCustomExercise from "./CustomExerciseCard.jsx";
import { databases, client } from "../../services/appwrite.js";
import { Link } from 'react-router-dom';
import { MoonLoader } from 'react-spinners';
import { Query } from 'appwrite'
import { useDebounce } from 'react-use';
import SearchSVG from '../svgItems/Search.jsx';

const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const collectionId = import.meta.env.VITE_COLLECTION_ID_EXERCISES;

const getFilePreviewUrl = (fileId) => `https://fra.cloud.appwrite.io/v1/storage/buckets/68939090000821f2eb3b/files/${fileId}/view?project=688de5130020c75d0e49&mode=admin`;
const getUniqueValue = (data, attribute) => {
    const values = [];
    for (let i = 0; i < data.length; i++) {
        const item = data[i];
        if (!item || !(attribute in item)) {
            continue;
        }

        const value = item[attribute];
        if (value === null || value === undefined || value === '') {
            continue;
        }

        if (values.indexOf(value) === -1) {
            values.push(value);
        }
    }

    return values;
}

const LibraryCard = () => {
    const [equip, setEquip] = useState('');
    const [muscle, setMuscle] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [allItems, setAllItems] = useState([])
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');

    useDebounce(() => setDebouncedSearchTerm(searchTerm), 500, [searchTerm]);



    const fetchExercises = useCallback(async() => {
        setLoading(true);
        try {
            const response = await databases.listDocuments(
                databaseId,
                collectionId,
                [Query.limit(1000), Query.orderAsc('name')]
            )
            console.log(response.documents);
            setAllItems(response.documents);
        }
        catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [databaseId, collectionId]);

    const equipment = useMemo(() => getUniqueValue(allItems, 'equipment'), [allItems]);
    const muscles = useMemo(() => getUniqueValue(allItems, 'primary_muscle_group'), [allItems]);

    const visibleItems = useMemo(() => {
        let out = allItems;
        if (equip) {
            out = out.filter((x) => x.equipment === equip);
        }
        if (muscle) {
            out = out.filter((x) => x.primary_muscle_group === muscle);
        }
        if (debouncedSearchTerm) {
            const q = debouncedSearchTerm.trim().toLowerCase();
            if (q) {
                out = out.filter(x => {
                    const name   = (x.name ?? '').toLowerCase();
                    const muscle = (x.primary_muscle_group ?? '').toLowerCase();
                    const equip  = (x.equipment ?? '').toLowerCase();
                    return name.includes(q) || muscle.includes(q) || equip.includes(q);
                });
            }
        }

        return out;
    }, [allItems, equip, muscle, debouncedSearchTerm])

    const equipmentNodes = equipment.map((v) => (
        <option key={String(v)} value={String(v)}>{String(v) === 'nan' ? 'None' : String(v)}</option>
    ))
    const musclesNodes = muscles.map((v) => (
        <option key={String(v)} value={String(v)}>{String(v)}</option>
    ))

    const didInit = useRef(false);
    useEffect(() => {
    if (didInit.current) return; // skip second run
    didInit.current = true;
    fetchExercises();

    const unsub = client.subscribe(
        [`databases.${databaseId}.collections.${collectionId}.documents`],
        (evt) => {
        if (
            evt.events.some(e =>
            e.endsWith('.create') || e.endsWith('.update') || e.endsWith('.delete')
            )
        ) {
            fetchExercises();
        }
        }
    );

    return () => unsub();
    }, [fetchExercises]);

    return (
        <div className="library-outer-wrap">
            <div className="library-fixed-wrap">
                <div className="library-inner-wrap">
                    <div style={{width: '100%', height: '100%', display: 'flex', flexDirection: 'column', border: '1px solid rgb(236, 237, 240)', borderRadius: '8px', overflow: 'hidden'}}>
                        <div className="library">
                            <div className="library-header-wrap">
                                <div style={{marginBottom: '16px'}} className="library-header">
                                    <h1>Library</h1>
                                    <CreateCustomExercise />
                                </div>
                                <select value={equip} onChange={(e) => setEquip(e.target.value)} aria-label={`Filter by equipment`}>
                                    <option value="">All Equipment</option>
                                    {equipmentNodes}
                                </select>

                                <select style={{marginTop: '8px'}} value={muscle} onChange={(e) => setMuscle(e.target.value)} aria-label={`Filter by muscles`}>
                                    <option value="">All Muscles</option>
                                    {musclesNodes}
                                </select>                               

                                <div className="searchbar">
                                    <div className="search-svg">
                                        <SearchSVG />
                                    </div>
                                    <input 
                                        type="search"
                                        placeholder="Search"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                            </div>
                            <div style={{paddingTop: '16px', paddingBottom: '0', paddingRight: '16px', paddingLeft: '16px'}} className="exercise-list-wrap">
                                <h3 style={{color: 'rgb(108, 115, 127)', textAlign: 'left', marginBottom: '8px'}} className="sidebar-section-header">All Exercises</h3>

                                {loading && <MoonLoader />}
                                {error && <div className="error">{error}</div>}
                                {!visibleItems.length && !loading && <div className="empty">No exercises match.</div>}
                                <div className="exercise-list">
                                    <ul>
                                        {visibleItems.map((ex) => (
                                            <li key={ex.$id}>
                                                <Link to={`/exercise/${ex.$id}`} className="exercise-row">
                                                    <img className="exercise-thumb" style={{
                                                        borderRadius: '24px',
                                                        borderStyle: 'solid',
                                                        borderColor: 'rgb(236, 237, 240)',
                                                        borderWidth: '1px',
                                                        overflow: 'hidden',
                                                        marginRight: '8px',
                                                        height: '48px',
                                                        width: '48px',
                                                    }} src={ex.thumbnail_id ? getFilePreviewUrl(ex.thumbnail_id) : '/Noctive-Logo.svg'} alt="" />
                                                    <div className="exercise-meta">
                                                    <p style={{textAlign: 'left', color: 'black'}} className="exercise-name" >{ex.name}</p>
                                                    <div style={{display: 'flex', justifyContent: 'space-between', gap: '20px'}}>
                                                        <p style={{textAlign: 'left', color: 'rgb(137, 143, 153)'}} className="exercise-sub">{ex.primary_muscle_group}</p>   
                                                        {ex.isCustom && 
                                                        <div style={{backgroundColor: 'rgb(74, 74, 74)', padding: '3px 10px', borderRadius: '7px'}}>
                                                            <p style={{color: '#fff', fontWeight: '500', fontSize: '14px', lineHeight: '20px', overflowWrap: 'break-word'}}>Custom</p>
                                                        </div>
                                                        }                              
                                                    </div>
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LibraryCard