import React from 'react';
import { Grid, Card, CardContent, Typography, Chip } from '@mui/material';
import { Style } from '../types';
import { PREDEFINED_STYLES } from '../data/styles';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';

interface StyleSelectorProps {
  onSelectStyle: (style: Style) => void;
  selectedStyle: string;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

export const StyleSelector: React.FC<StyleSelectorProps> = ({ onSelectStyle, selectedStyle }) => {
  const [ref, inView] = useInView({ triggerOnce: true, threshold: 0.1 });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "visible" : "hidden"}
      variants={containerVariants}
    >
      <Grid container spacing={2}>
        {PREDEFINED_STYLES.map((style) => (
          <Grid size={{ xs: 6, sm: 3 }} key={style.id}>
            <motion.div layout variants={cardVariants}>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Card
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  border: selectedStyle === style.id ? '2px solid' : '2px solid transparent',
                  borderColor: selectedStyle === style.id ? 'primary.main' : 'transparent',
                  borderRadius: 2.5,
                  transition: 'all 0.3s ease',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    bgcolor: selectedStyle === style.id ? 'primary.50' : 'transparent',
                    transition: 'bgcolor 0.3s ease',
                  },
                }}
                elevation={selectedStyle === style.id ? 8 : 2}
                onClick={() => onSelectStyle(style)}
              >
                <CardContent sx={{ position: 'relative', zIndex: 1 }}>
                  <Typography 
                    variant="h2" 
                    align="center" 
                    sx={{ mb: 1, fontSize: '2.5rem' }}
                  >
                    🎨
                  </Typography>
                  <Typography 
                    variant="h6" 
                    align="center" 
                    gutterBottom 
                    fontWeight={600}
                  >
                    {style.name}
                  </Typography>
                  <Typography 
                    variant="body2" 
                    color="text.secondary" 
                    align="center"
                    sx={{ fontSize: '0.75rem', lineHeight: 1.3 }}
                  >
                    {style.description}
                  </Typography>
                  
                  {selectedStyle === style.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ 
                        type: "spring", 
                        stiffness: 500, 
                        damping: 20 
                      }}
                    >
                      <Chip
                        label="Selected"
                        color="primary"
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          fontSize: '0.7rem',
                        }}
                      />
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
            </motion.div>
          </Grid>
        ))}
      </Grid>
    </motion.div>
  );
};
