import StartScreen from '@/components/StartScreen';
import Matter from 'matter-js';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';

const PLAYER_SIZE = 40;
const FLOOR_HEIGHT = 50;
const PLATFORM_WIDTH = 100;
const PLATFORM_HEIGHT = 20;

export default function HomeScreen() {
  const [running, setRunning] = useState(false);
  const engineRef = useRef<Matter.Engine | null>(null);
  const playerRef = useRef<Matter.Body | null>(null);
  const requestRef = useRef<number>();
  const keysPressed = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!running) return;

    // Create physics engine
    const engine = Matter.Engine.create({ enableSleeping: false });
    engineRef.current = engine;

    // Create player
    const player = Matter.Bodies.rectangle(50, 200, PLAYER_SIZE, PLAYER_SIZE, { 
      label: 'Player',
      friction: 0.001,
      restitution: 0
    });
    playerRef.current = player;

    // Create floor and platforms
    const floor = Matter.Bodies.rectangle(200, 500, 400, FLOOR_HEIGHT, { 
      isStatic: true, 
      label: 'Floor' 
    });
    const platform1 = Matter.Bodies.rectangle(300, 350, PLATFORM_WIDTH, PLATFORM_HEIGHT, { 
      isStatic: true, 
      label: 'Platform' 
    });

    Matter.World.add(engine.world, [player, floor, platform1]);

    // Game loop
    let lastTime = Date.now();
    const gameLoop = () => {
      const now = Date.now();
      const delta = now - lastTime;
      lastTime = now;

      // Handle controls
      if (playerRef.current) {
        const player = playerRef.current;
        
        if (keysPressed.current.has('ArrowLeft')) {
          Matter.Body.setVelocity(player, { x: -5, y: player.velocity.y });
        } else if (keysPressed.current.has('ArrowRight')) {
          Matter.Body.setVelocity(player, { x: 5, y: player.velocity.y });
        } else {
          Matter.Body.setVelocity(player, { x: 0, y: player.velocity.y });
        }

        if (keysPressed.current.has(' ')) {
          // Simple jump - only if near ground
          if (Math.abs(player.velocity.y) < 0.5) {
            Matter.Body.setVelocity(player, { x: player.velocity.x, y: -10 });
          }
        }
      }

      Matter.Engine.update(engine, delta);
      requestRef.current = requestAnimationFrame(gameLoop);
    };

    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
    };
  }, [running]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const onKeyDown = (e: KeyboardEvent) => {
        if (!running) return;
        keysPressed.current.add(e.key);
      };

      const onKeyUp = (e: KeyboardEvent) => {
        keysPressed.current.delete(e.key);
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      return () => {
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
      };
    }
  }, [running]);

  const renderBodies = () => {
    if (!engineRef.current) return null;

    const bodies = Matter.Composite.allBodies(engineRef.current.world);
    
    return bodies.map((body, index) => {
      const width = body.bounds.max.x - body.bounds.min.x;
      const height = body.bounds.max.y - body.bounds.min.y;
      const x = body.position.x - width / 2;
      const y = body.position.y - height / 2;

      let color = 'gray';
      if (body.label === 'Player') color = 'red';
      else if (body.label === 'Floor') color = 'green';
      else if (body.label === 'Platform') color = 'brown';

      return (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width,
            height,
            backgroundColor: color,
          }}
        />
      );
    });
  };

  // Force re-render on animation frame
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!running) return;
    
    const interval = setInterval(() => {
      setTick(t => t + 1);
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [running]);

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} />
      {!running ? (
        <StartScreen onStart={() => setRunning(true)} />
      ) : (
        <View style={styles.gameContainer}>
          {renderBodies()}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  gameContainer: {
    flex: 1,
    backgroundColor: '#87CEEB',
    position: 'relative',
  },
});
