import { useOutletContext } from 'react-router-dom';
import type { LayoutOutletContext } from '../layouts/AppLayout';

export function useLayout() {
  return useOutletContext<LayoutOutletContext>();
}
