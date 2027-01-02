import { useOutletContext } from 'react-router-dom';
import type { Experiment } from '../content/checkoutReplay';

export function useExperiment() {
  return useOutletContext<{
    experiment: Experiment;
    setExperiment: (value: Experiment) => void;
  }>();
}
