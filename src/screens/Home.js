import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import { useNavigation } from "@react-navigation/native";
// --- CORES GLOBAIS (MANTENDO O PADRÃO) ---
const COLORS = {
  bg: '#121214',
  card: '#202024',
  border: '#29292e',
  primary: '#8257e5',   // Roxo (Jogo 1)
  secondary: '#04d361', // Verde
  subtext: '#a8a8b3',
  game2: '#00B4D8',     // Azul (Jogo 2)
  locked: '#323238'
};

// --- COMPONENTE DO CARD (REUTILIZÁVEL) ---
const GameCard = ({ title, subtitle, color, icon, onPress, disabled, status }) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (!disabled) Animated.spring(scaleAnim, { toValue: 0.96, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    if (!disabled) Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <TouchableOpacity
      activeOpacity={disabled ? 1 : 0.9}
      onPress={!disabled ? onPress : null}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={{ width: '100%', marginBottom: 20 }}
    >
      <Animated.View style={[
        styles.gameCard, 
        disabled && styles.gameCardDisabled,
        { transform: [{ scale: scaleAnim }], borderColor: disabled ? COLORS.border : color }
      ]}>
        
        <View style={[styles.cardIconBox, { backgroundColor: disabled ? COLORS.border : color }]}>
          <Text style={{ fontSize: 30 }}>{icon}</Text>
        </View>

        <View style={styles.cardContent}>
          <Text style={[styles.cardTitle, disabled && { color: COLORS.subtext }]}>{title}</Text>
          <Text style={styles.cardSubtitle}>{subtitle}</Text>
          
          {status && (
            <View style={[styles.statusBadge, { backgroundColor: disabled ? COLORS.border : color }]}>
              <Text style={styles.statusText}>{status}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardArrow}>
          <Text style={{ color: COLORS.subtext, fontSize: 20, fontWeight: 'bold' }}>
            {disabled ? '🔒' : '➝'}
          </Text>
        </View>

      </Animated.View>
    </TouchableOpacity>
  );
};


// --- TELA INICIAL / VITRINE ---
// O `onNavigate` deve ser uma função passada pela navegação externa, 
// ex: onNavigate('VisualMemory') ou navigation.navigate('VisualMemory')
export default function Home({ onNavigate }) { 
  
  const navigation = useNavigation();

  const handleNavigateToMemory = () => {
    navigation.navigate("Jogo1"); 
  };

    const handleNavigateToHunt = () => {
    navigation.navigate("Jogo2"); 
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />
      
      <View style={styles.homeHeader}>
        <View>
          <Text style={styles.appTitle}>ARCADE<Text style={{ color: COLORS.primary }}>MIND</Text></Text>
          <Text style={styles.appSubtitle}>Treine seu cérebro hoje</Text>
        </View>
        <View style={styles.avatarPlaceholder}>
          <Text style={{fontSize: 20}}>🧠</Text>
        </View>
      </View>

      <View style={styles.vitrineContainer}>
        <Text style={styles.sectionTitle}>JOGOS DISPONÍVEIS</Text>
        
        {/* CARD JOGO 1 - MEMÓRIA VISUAL */}
        <GameCard 
          title="Memória Visual"
          subtitle="Memorize padrões e teste seus limites."
          color={COLORS.primary}
          icon="🧩"
          status="JOGAR"
          onPress={handleNavigateToMemory}
        />

                <GameCard 
          title="Pattern Hunt"
          subtitle="Encontre o item que foge do padrão e elimine-o."
          color={COLORS.primary}
          icon="🎯"
          status="JOGAR"
          onPress={handleNavigateToHunt}
        />

        <Text style={[styles.sectionTitle, { marginTop: 20 }]}>EM BREVE</Text>

        {/* CARD JOGO 2 - FUTURO (DESABILITADO) */}
        <GameCard 
          title="Desafio Lógico"
          subtitle="Resolva sequências matemáticas rápidas."
          color={COLORS.game2}
          icon="⚡"
          status="BREVE"
          disabled={true}
        />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>v1.0.0 • ARCADEMIND</Text>
      </View>
    </SafeAreaView>
  );
}

// --- ESTILOS ---

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  homeHeader: {
    padding: 24,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
  appSubtitle: {
    color: COLORS.subtext,
    fontSize: 14,
  },
  avatarPlaceholder: {
    width: 45, height: 45,
    borderRadius: 25,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  vitrineContainer: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  sectionTitle: {
    color: COLORS.subtext,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 15,
    textTransform: 'uppercase',
  },
  gameCard: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  gameCardDisabled: {
    opacity: 0.6,
    backgroundColor: COLORS.locked,
    borderColor: COLORS.border,
    shadowOpacity: 0,
  },
  cardIconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.subtext,
    marginBottom: 8,
    lineHeight: 16,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardArrow: {
    marginLeft: 10,
    justifyContent: 'center',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    color: COLORS.border,
    fontSize: 12,
  },
});