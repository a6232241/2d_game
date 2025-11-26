import Matter from 'matter-js';

const Controls = (entities, { events }) => {
  let player = entities.Player.body;

  if (events.length) {
    for (let i = 0; i < events.length; i++) {
      if (events[i].type === 'move-left') {
        Matter.Body.setVelocity(player, { x: -3, y: player.velocity.y });
      } else if (events[i].type === 'move-right') {
        Matter.Body.setVelocity(player, { x: 3, y: player.velocity.y });
      } else if (events[i].type === 'jump') {
        Matter.Body.setVelocity(player, { x: player.velocity.x, y: -10 });
      }
    }
  }

  return entities;
};

export default Controls;
