import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Home from '../screens/Home';
import Jogo1 from '../screens/Jogo1';
import Jogo2 from '../screens/Jogo2';
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarShowLabel: false,

        tabBarStyle: {
          backgroundColor: '#0C0C0C',
          borderTopWidth: 0,
          height: 75,
          paddingBottom: 10,
          paddingTop: 10,
        },

        tabBarActiveTintColor: '#04d361',
        tabBarInactiveTintColor: '#444',

        tabBarIcon: ({ color, size }) => {
          let iconName = 'home';

          if (route.name === 'Home') iconName = 'home';
          if (route.name === 'Jogo1') iconName = 'extension-puzzle';
          if (route.name === 'Jogo2') iconName = 'grid';

          return <Ionicons name={iconName} size={28} color={color} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Jogo1" component={Jogo1} />
      <Tab.Screen name="Jogo2" component={Jogo2} />
    </Tab.Navigator>
  );
}
