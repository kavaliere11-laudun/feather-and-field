# "Meet the Buff Orpington": ./ighome2.sh SHOT PORT OUT   (STILLS=1 DSF=1 EVERY=…: a quick look)
cd "$(dirname "$0")"; P=$2; export TIER=4 BREED=${BREED:-orp} ONLY=down
case $1 in
meet) ROOM=3.4 DOWN='{"at":[0.92,4.1],"yaw":15,"us":0,"turn":0,"birds":[["hen",0,1.12,5.55,0.0]]}' CAMS='{"down":{"at":[1.02,0.52,5.35],"dist":2.55,"el":7,"az":-30,"fov":34,"clear":1.2}}' TIME=10:30 N=${N:-100} PORT=$P timeout 590 ./withserver.sh node igday.mjs $3;;
home) ROOM=3.4 DOWN='{"at":[0.92,4.1],"yaw":15,"gone":1,"birds":[["hen",0,1.36,4.55,-0.2,[0.8,1.6]],["hen",1,0.5,4.4,0.35],["rooster",0,0.98,4.75,0.1,[1.9,2.6]]]}' CAMS='{"down":{"at":[0.72,0.8,2.9],"dist":5.9,"el":9,"az":-30,"fov":34,"clear":3.0}}' TIME=10:30 N=${N:-104} PORT=$P timeout 590 ./withserver.sh node igday.mjs $3;;
flock) ROOM=3.4 DOWN='{"at":[0.92,4.1],"yaw":15,"gone":1,"birds":[["hen",0,0.98,5.05,-0.1,[0.8,1.6]],["hen",1,0.5,4.72,0.3],["rooster",0,1.32,4.66,-0.3,[1.9,2.6]]]}' CAMS='{"down":{"at":[0.97,0.5,4.85],"dist":3.35,"el":8,"az":-30,"fov":34,"clear":1.8}}' TIME=10:30 N=${N:-104} PORT=$P timeout 590 ./withserver.sh node igday.mjs $3;;
fluff) ROOM=3.4 DOWN='{"at":[0.92,4.1],"yaw":15,"gone":1,"birds":[["hen",0,1.05,5.4,0.35,[],[0.75,2.1]]]}' CAMS='{"down":{"at":[1.02,0.42,5.35],"dist":2.0,"el":8,"az":-30,"fov":34,"clear":0.9}}' TIME=17:30 N=${N:-100} PORT=$P timeout 590 ./withserver.sh node igday.mjs $3;;
hug) LAMP=${LAMP:-2.3} HUGFREE=1 HUGAT=${HA:-24} CAMS='{"hug":{"dist":3.15,"el":6,"clear":0.5,"turn":-66,"at":[0,1.1,0],"fwd":0.16,"push":0.1}}' ONLY=hug TIME=${TM:-17:30} N=${N:-176} PORT=$P timeout 590 ./withserver.sh node igday.mjs $3;;
esac 2>&1 | grep "ERR\|Error" | cut -c1-300
