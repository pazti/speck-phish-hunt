"use strict";
const assert = require("node:assert");
const { accessFlags } = require("../desk.js");
assert.deepEqual(accessFlags({name:"A",role:"Founder",status:"active",lastActiveDays:0,sharedPassword:false,systems:["Email","Banking","Cloud","Client vault"]}), []);
const flags = accessFlags({name:"B",role:"Junior support",status:"left",lastActiveDays:90,sharedPassword:true,systems:["Banking","Cloud","Email","Payroll"]});
assert.ok(flags.length >= 4, flags.join(","));
console.log("DESK TESTS PASSED");
