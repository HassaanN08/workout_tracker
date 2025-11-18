import { checkSession } from "./checkSession";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const ProtectedRoute = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const verify = async () => {
            const session = await checkSession();
            if (!session) {
                navigate('/login');
            } else {
                setLoading(false);
            }
        }
        verify();
    }, [navigate])

    if (loading) {
        return null;
    } else {
        return children;
    }
}

export const UnProtectedRoute = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const verify = async () => {
            const session = await checkSession();
            if (session) {
                navigate('/');
            } else {
                setLoading(false);
            }
        }
        verify();
    }, [navigate])

    if (loading) {
        return null;
    } else {
        return children;
    }
}