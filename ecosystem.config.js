module.exports = {
    apps: [
      {
        name: 'avl',
        script: 'npm',
        args: 'run start -- -H 0.0.0.0 -p 3090',
        cwd: './',
        env: {
          NODE_ENV: 'production', 
          NEXTAUTH_SECRET: '909f6c5ca4f99681dd54f4729db95a216f04cc3308c9f4eaa7f10c52203238dd',
          NEXTAUTH_URL: 'https://avl-dev-demo.netflowai.com/'
        },
      },
    ],
  };
  
