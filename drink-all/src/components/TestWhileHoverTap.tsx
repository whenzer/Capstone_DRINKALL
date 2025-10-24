import React from 'react';
import { motion } from 'framer-motion';

const TestWhileHoverTap: React.FC = () => {
  return (
    <div style={{ padding: '50px', textAlign: 'center' }}>
      <h1>Test whileHover and whileTap</h1>
      <motion.div
        style={{
          width: '200px',
          height: '200px',
          backgroundColor: '#3b82f6',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontSize: '18px',
          fontWeight: 'bold',
          margin: '0 auto',
          cursor: 'pointer'
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        Hover & Tap Me!
      </motion.div>
      <p style={{ marginTop: '20px', color: '#666' }}>
        This component should scale to 1.1x on hover and 0.9x on tap/click.
      </p>
    </div>
  );
};

export default TestWhileHoverTap;