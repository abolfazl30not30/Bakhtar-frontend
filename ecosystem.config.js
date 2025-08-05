module.exports = {
    apps: [
      {
        name: 'avl',
        script: 'npm',
        args: 'run start -- -H 0.0.0.0 -p 3090',
        cwd: './',
      },
    ],
  };
  
