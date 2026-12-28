import {solve} from './inspection.js'
self.onmessage=({data})=>self.postMessage(solve(data))
