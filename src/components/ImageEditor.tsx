
import React from 'react';
import ComingSoon from './ComingSoon';

interface ImageEditorProps {
  credits: number;
  onUseCredit: () => Promise<boolean>;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ credits, onUseCredit }) => {
  return (
    <ComingSoon 
      type="image"
      title="AI Image Editor"
      description="Advanced AI-powered image editing tools - Coming Soon!"
    />
  );
};

export default ImageEditor;
