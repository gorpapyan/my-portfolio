import type { useAdminDeletion } from './useAdminDeletion';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { Feedback } from '../../components/shared/Feedback';
import { useLanguage } from '../../context/LanguageContext';

export function AdminDeletion({ deletion, consequence }: {
  deletion: ReturnType<typeof useAdminDeletion>; consequence?: string;
}) {
  const { t } = useLanguage();
  const { choice } = deletion;
  return <>
    {deletion.done && <Feedback notice={{ kind: 'success', message: t('controls.deleted') + ' “' + deletion.done + '”' }} />}
    {choice && <ConfirmDialog item={choice.name} consequence={consequence ?? t('portfolio.dashboard.deleteEntry')}
      onConfirm={choice.remove} onCancel={deletion.cancel} onSuccess={deletion.complete} />}
  </>;
}
