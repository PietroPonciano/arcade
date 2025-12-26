import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';

const Timer = ({ duration, onFinish, isRunning, onTimeUpdate }) => {
  // O valor vai de 1 (cheio) até 0 (vazio)
  const progress = useRef(new Animated.Value(1)).current;
  const timeStart = useRef(Date.now());
  const intervalRef = useRef(null);

  useEffect(() => {
    if (isRunning) {
      // 1. Reseta o valor para 1 (barra cheia) imediatamente
      progress.setValue(1);
      timeStart.current = Date.now();

      // 2. Inicia a animação
      Animated.timing(progress, {
        toValue: 0,
        duration: duration,
        easing: Easing.linear, // IMPORTANTE: Faz o tempo passar de forma constante
        useNativeDriver: false, // False é necessário para animar 'width' e 'backgroundColor' juntos
      }).start(({ finished }) => {
        if (finished && onFinish) {
          onFinish();
        }
      });

      // 3. Atualização numérica (para o texto no Header)
      if (intervalRef.current) clearInterval(intervalRef.current);
      
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - timeStart.current;
        const remaining = Math.max(0, duration - elapsed);
        
        if (onTimeUpdate) {
            onTimeUpdate(remaining);
        }
        
        // Se o tempo acabar matematicamente, limpa o intervalo
        if (remaining <= 0) {
            clearInterval(intervalRef.current);
        }
      }, 50); // 50ms para atualização mais suave do texto

    } else {
      // Se pausar/parar
      progress.stopAnimation();
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    // Cleanup ao desmontar
    return () => {
      progress.stopAnimation();
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [duration, isRunning]); // Removi onFinish das dependências para evitar loops, mas ele é chamado dentro

  // --- INTERPOLAÇÕES ---

  // Largura: de 0% a 100%
  const widthInterpolated = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  // Cor: Vermelho (fim) -> Amarelo (30%) -> Verde (início)
  const colorInterpolated = progress.interpolate({
    inputRange: [0, 0.3, 1], 
    outputRange: ['#e51c44', '#fdd835', '#04d361'], 
    extrapolate: 'clamp'
  });

  return (
    <View style={styles.timerContainer}>
      <Animated.View 
        style={[
          styles.timerFill, 
          { 
            width: widthInterpolated,
            backgroundColor: colorInterpolated // A cor mágica acontece aqui
          }
        ]} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  timerContainer: {
    height: 10, // Um pouco mais grosso para ver melhor a cor
    backgroundColor: '#29292e',
    borderRadius: 5,
    overflow: 'hidden',
    width: '100%',
    borderWidth: 1,
    borderColor: '#333'
  },
  timerFill: {
    height: '100%',
    borderRadius: 5,
  },
});

export default Timer;