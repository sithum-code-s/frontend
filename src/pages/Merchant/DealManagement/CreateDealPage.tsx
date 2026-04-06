import React, { useState } from 'react';
import DealForm from '../../../features/DealManagement/components/DealForm/DealForm';
import type { CreateDealFormData } from '../../../features/DealManagement/types/deals.types';
import * as dealsApi from '../../../features/DealManagement/api/deals.api';

interface Props {
  onDealCreated: (dealId: string) => void;
  onCancel: () => void;
}

const CreateDealPage: React.FC<Props> = ({ onDealCreated, onCancel }) => {
  const [, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateDealFormData) => {
    setError(null);
    const deal = await dealsApi.createDeal(data);
    onDealCreated(deal.id);
  };

  return (
    <DealForm
      onSubmit={handleSubmit}
      onCancel={onCancel}
    />
  );
};

export default CreateDealPage;
