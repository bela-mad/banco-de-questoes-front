import { useId } from 'react';

export const FieldHelp = ({ description }) => {
  const id = useId();
  return <details className="field-help disclosure-help">
    <summary aria-label="Mais informações" aria-describedby={id}>i</summary>
    <p id={id}>{description}</p>
  </details>;
};
