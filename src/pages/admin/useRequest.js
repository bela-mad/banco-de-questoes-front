import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../../services/api';

export const useRequest = (loader) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const requestId = useRef(0);

    const load = useCallback(async () => {
        const id = ++requestId.current;
        setLoading(true);
        setError('');
        setData(null);
        try {
            const result = await loader();
            if (id === requestId.current) setData(result);
        } catch (err) {
            if (id === requestId.current) setError(getErrorMessage(err));
        } finally {
            if (id === requestId.current) setLoading(false);
        }
    }, [loader]);

    useEffect(() => {
        load();
        const pendingRequest = requestId;
        return () => { pendingRequest.current++; };
    }, [load]);

    return { data, loading, error, reload: load };
};
