import Matter from 'matter-js';
import { View } from 'react-native';

const Box = (props) => {
  const widthBody = props.body.bounds.max.x - props.body.bounds.min.x;
  const heightBody = props.body.bounds.max.y - props.body.bounds.min.y;

  const xBody = props.body.position.x - widthBody / 2;
  const yBody = props.body.position.y - heightBody / 2;

  const color = props.color;

  return (
    <View
      style={ {
        position: 'absolute',
        left: xBody,
        top: yBody,
        width: widthBody,
        height: heightBody,
        backgroundColor: color,
      } }
    />
  );
};

export default (gameWorld) => {
  let engine = Matter.Engine.create({ enableSleeping: false });
  let world = engine.world;

  let player = Matter.Bodies.rectangle(50, 200, 40, 40, { label: "Player" });
  let floor = Matter.Bodies.rectangle(200, 500, 400, 50, { isStatic: true, label: "Floor" });
  let platform1 = Matter.Bodies.rectangle(300, 350, 100, 20, { isStatic: true, label: "Platform" });

  Matter.World.add(world, [player, floor, platform1]);

  return {
    physics: { engine: engine, world: world },
    Player: { body: player, size: [40, 40], color: 'red', renderer: Box },
    Floor: { body: floor, size: [400, 50], color: 'green', renderer: Box },
    Platform1: { body: platform1, size: [100, 20], color: 'brown', renderer: Box },
  };
};
