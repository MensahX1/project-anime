import {describe,it,expect} from 'vitest';
import {moveTile} from './WorkoutBuilder';
describe('workout sequence order',()=>{it('moves selected exercise to the destination without mutating the original',()=>{const a=['Bench','Row','Curl'];expect(moveTile(a,0,2)).toEqual(['Row','Curl','Bench']);expect(a).toEqual(['Bench','Row','Curl']);expect(moveTile(a,2,0)).toEqual(['Curl','Bench','Row']);});it('leaves invalid indexes alone',()=>expect(moveTile(['Bench'],3,0)).toEqual(['Bench']));});
