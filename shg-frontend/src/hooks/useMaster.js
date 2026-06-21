import { useState, useEffect } from "react";
import API from '../services/api';

export const useMaster = () => {
 const [ talukas, setTalukas ] = useState([]);
 const [ activities, setActivities ] = useState([]);
 const [ banks, setBanks ] = useState([]);
 const [ loading, setLoading ] = useState([]);
 const [ error, setError ] = useState(null);

 useEffect(() => {
  fetchMaster();
 }, []);

 const fetchMaster = async () => {
   try {
    // Promise.allSettled never fails even if one endpoint fails
    const [ talukaRes, activityRes, bankRes ] = await Promise.allSettled([
     API.get('/master/talukas'),
     API.get('/master/activities'),
     API.get('/master/banks')
    ]);

    if(talukaRes.status === 'fulfilled')
     setTalukas(talukaRes.value.data);
    else
     console.error('Talukas Failed: ', talukaRes.reason);

    if(activityRes.status === 'fulfilled')
     setActivities(activityRes.value.data);
    else
     console.error('Activities Failed: ', activityRes.reason);

    if(bankRes.status === 'fulfilled')
     setBanks(bankRes.value.data);
    else 
     console.error('Banks Failed: ', bankRes.reason);

   } catch (err) {
    console.error('Failed to load master data', err);
    setError('Failed to load Form data.')
   } finally {
    setLoading(false);
   }
  };

 return { talukas, activities, banks, loading, error };
};