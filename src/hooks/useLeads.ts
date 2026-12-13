import { useContext } from 'react';
import { LeadsContext } from '../context/LeadsContext';
export default function useLeads() { return useContext(LeadsContext); }
