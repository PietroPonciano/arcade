import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions, Easing } from 'react-native';

// --- ITEM INDIVIDUAL DO GRID ---
const GridItem = ({ item, index, onItemPress, size, padding, feedback, isGridActive }) => {
  // Animações
  const scaleAnim = useRef(new Animated.Value(0)).current; 
  const colorAnim = useRef(new Animated.Value(0)).current; 
  const moveAnim = useRef(new Animated.Value(0)).current;  

  // 1. Animação de Entrada (Cascata)
  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 40,
      delay: index * 30,
      useNativeDriver: false,   // ⬅⬅ ALTERADO
    }).start();
  }, []);

  // 2. Animação de Feedback (Cor e Piscar)
  useEffect(() => {
    if (feedback) {
      const shouldAnimateColor = 
        (feedback === 'success' && item.isAnomaly) || 
        (feedback === 'error' && !item.isAnomaly);

      if (shouldAnimateColor) {
        Animated.sequence([
          Animated.timing(colorAnim, { toValue: 1, duration: 100, useNativeDriver: false }),
          Animated.timing(colorAnim, { toValue: 0, duration: 100, delay: 100, useNativeDriver: false }),
          Animated.timing(colorAnim, { toValue: 1, duration: 100, useNativeDriver: false }),
          Animated.timing(colorAnim, { toValue: 0, duration: 100, useNativeDriver: false }),
        ]).start();
      }
    }
  }, [feedback]);

  // 3. Movimento Contínuo (Níveis Difíceis)
  useEffect(() => {
    if (item.shouldAnimate && isGridActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(moveAnim, { toValue: 3, duration: 800, easing: Easing.sin, useNativeDriver: false }), // ⬅⬅ ALTERADO
          Animated.timing(moveAnim, { toValue: -3, duration: 800, easing: Easing.sin, useNativeDriver: false }),
          Animated.timing(moveAnim, { toValue: 0, duration: 800, easing: Easing.sin, useNativeDriver: false }),
        ])
      ).start();
    } else {
      moveAnim.setValue(0);
      moveAnim.stopAnimation();
    }
  }, [item.shouldAnimate, isGridActive]);

  // Interpolação de cor
  const targetColor = item.isAnomaly ? '#04d361' : '#e51c44';

  const backgroundColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [item.color, targetColor]
  });

  // Efeito de clique
  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.9, useNativeDriver: false }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, friction: 3, useNativeDriver: false }).start();
  };

  const itemStyle = {
    width: item.size,
    height: item.size,
    backgroundColor: backgroundColor,
    borderRadius: 12,
    opacity: item.opacity,
    borderWidth: item.borderStyle === 'dashed' ? 2 : 0,
    borderStyle: item.borderStyle,
    borderColor: 'rgba(255,255,255,0.5)',
    transform: [
      { scale: scaleAnim },
      { translateY: moveAnim },
      { rotateY: item.isMirrored ? '180deg' : '0deg' }
    ],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  };

  const textStyle = {
    fontSize: item.size * 0.55,
    color: 'rgba(255,255,255,0.9)', 
    transform: [{ rotateY: item.isMirrored ? '180deg' : '0deg' }] 
  };

  return (
    <View style={{ padding: padding }}>
      <TouchableOpacity
        onPress={() => onItemPress(item.id, item.isAnomaly)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={!isGridActive || feedback !== null}
        activeOpacity={1}
        style={styles.touchableArea}
      >
        <Animated.View style={[styles.gridItem, itemStyle]}>
          <Animated.Text style={[styles.itemText, textStyle]}>
            {item.shape}
          </Animated.Text>
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
};

// --- COMPONENTE GRID PRINCIPAL ---
const Grid = ({ data, gridSize, onItemPress, feedback, isGridActive }) => {
  const totalPadding = 20;
  const windowWidth = Dimensions.get('window').width;
  const availableWidth = windowWidth - totalPadding;

  const itemSizeWithPadding = Math.floor(availableWidth / gridSize); 
  const itemSize = itemSizeWithPadding * 0.85;
  const padding = (itemSizeWithPadding - itemSize) / 2;

  return (
    <View style={[styles.gridContainer, { width: availableWidth }]}>
      {data.map((item, index) => (
        <GridItem
          key={item.id}
          index={index}
          item={item}
          onItemPress={onItemPress}
          size={itemSize}
          padding={padding}
          feedback={feedback}
          isGridActive={isGridActive}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
  },
  touchableArea: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  gridItem: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemText: {
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default Grid;
