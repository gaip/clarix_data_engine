#!/bin/bash
docker run --rm acrclarixe261a1.azurecr.io/clarix-full:latest sh -c "ls -la /usr/share/nginx/html/ && echo '---DEMO---' && ls -la /usr/share/nginx/html/demo/ 2>/dev/null || echo 'demo folder not found' && echo '---INDEX---' && head -3 /usr/share/nginx/html/index.html"
