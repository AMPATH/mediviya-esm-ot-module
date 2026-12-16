import React from 'react';
import { useTranslation } from 'react-i18next';
import { Workspace2, type Workspace2DefinitionProps } from '@openmrs/esm-framework';

import SurgicalAppointmentForm from '../../forms/surgical-appointment.form';
import { type ISurgicalAppointment, type ISurgicalBlock } from '../../../utils/types';

export interface AddSurgicalAppointmentWorkspaceProps {
  surgicalBlock: ISurgicalBlock;
  surgicalAppointment?: ISurgicalAppointment;
}

const AddSurgicalAppointment: React.FC<Workspace2DefinitionProps<AddSurgicalAppointmentWorkspaceProps>> = ({
  closeWorkspace,
  workspaceProps,
}) => {
  const { t } = useTranslation();

  return (
    <Workspace2 title={t('add-surgery', 'Add Surgery')}>
      <SurgicalAppointmentForm
        state={workspaceProps}
        closeWorkspace={() => closeWorkspace({ discardUnsavedChanges: true })}
      />
    </Workspace2>
  );
};

export default AddSurgicalAppointment;
