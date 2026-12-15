export default {
	"reveal": {
		"index": 0,
		"type": "reveal",
		"board": [
			[
				{
					"name": "L3"
				},
				{
					"name": "S",
					"scatter": true
				},
				{
					"name": "L3"
				},
				{
					"name": "L3"
				},
				{
					"name": "L2"
				}
			],
			[
				{
					"name": "L3"
				},
				{
					"name": "L3"
				},
				{
					"name": "W",
					"wild": true,
					"multiplier": 1
				},
				{
					"name": "L1"
				},
				{
					"name": "C",
					"prize": 5
				}
			],
			[
				{
					"name": "S",
					"scatter": true
				},
				{
					"name": "L1"
				},
				{
					"name": "L1"
				},
				{
					"name": "H3"
				},
				{
					"name": "H3"
				}
			]
		],
		"paddingPositions": [
			1,
			4,
			41
		],
		"gameType": "basegame",
		"anticipation": [
			0,
			0,
			0
		]
	},
	"setTotalWin": {
		"index": 1,
		"type": "setTotalWin",
		"amount": 0
	},
	"finalWin": {
		"index": 2,
		"type": "finalWin",
		"amount": 0
	},
	"winInfo": {
		"index": 1,
		"type": "winInfo",
		"totalWin": 200,
		"wins": [
			{
				"symbol": "L2",
				"kind": 3,
				"win": 200,
				"positions": [
					{
						"reel": 0,
						"row": 3
					},
					{
						"reel": 1,
						"row": 2
					},
					{
						"reel": 2,
						"row": 1
					}
				],
				"meta": {
					"lineIndex": 5,
					"multiplier": 1,
					"winWithoutMult": 200,
					"globalMult": 1,
					"lineMultiplier": 1
				}
			}
		]
	},
	"setWin": {
		"index": 2,
		"type": "setWin",
		"amount": 200,
		"winLevel": 4
	},
	"pieGag": {
		"index": 1,
		"type": "pieGag",
		"positions": [
			{
				"reel": 1,
				"row": 2
			}
		]
	},
	"holdStart": {
		"index": 2,
		"type": "holdStart",
		"coins": [
			{
				"reel": 0,
				"row": 3,
				"value": 1,
				"kind": "coin"
			},
			{
				"reel": 1,
				"row": 2,
				"value": 3,
				"kind": "coin"
			},
			{
				"reel": 1,
				"row": 3,
				"value": 2,
				"kind": "coin"
			},
			{
				"reel": 2,
				"row": 2,
				"value": 5,
				"kind": "coin"
			}
		],
		"respins": 3
	},
	"holdRespin": {
		"index": 3,
		"type": "holdRespin",
		"newCoins": [
			{
				"reel": 2,
				"row": 3,
				"value": 1,
				"kind": "coin"
			}
		],
		"respinsLeft": 3
	},
	"projectionist": {
		"index": 6,
		"type": "projectionist",
		"reel": 0,
		"row": 1,
		"collected": [
			{
				"reel": 0,
				"row": 3,
				"value": 1
			},
			{
				"reel": 1,
				"row": 2,
				"value": 3
			},
			{
				"reel": 1,
				"row": 3,
				"value": 2
			},
			{
				"reel": 2,
				"row": 1,
				"value": 5
			},
			{
				"reel": 2,
				"row": 2,
				"value": 5
			},
			{
				"reel": 2,
				"row": 3,
				"value": 1
			}
		],
		"value": 17
	},
	"doubleFeature": {
		"index": 10,
		"type": "doubleFeature",
		"reel": 1,
		"row": 1,
		"targets": [
			{
				"reel": 0,
				"row": 1,
				"from": 17,
				"to": 34
			},
			{
				"reel": 2,
				"row": 1,
				"from": 5,
				"to": 10
			}
		]
	},
	"holdEnd": {
		"index": 14,
		"type": "holdEnd",
		"coins": [
			{
				"reel": 0,
				"row": 1,
				"value": 34,
				"kind": "projectionist"
			},
			{
				"reel": 0,
				"row": 3,
				"value": 1,
				"kind": "coin"
			},
			{
				"reel": 1,
				"row": 1,
				"value": 3,
				"kind": "doubleFeature"
			},
			{
				"reel": 1,
				"row": 2,
				"value": 3,
				"kind": "coin"
			},
			{
				"reel": 1,
				"row": 3,
				"value": 2,
				"kind": "coin"
			},
			{
				"reel": 2,
				"row": 1,
				"value": 10,
				"kind": "coin"
			},
			{
				"reel": 2,
				"row": 2,
				"value": 5,
				"kind": "coin"
			},
			{
				"reel": 2,
				"row": 3,
				"value": 1,
				"kind": "coin"
			}
		],
		"coinTotal": 5900,
		"fullHouse": 0,
		"doubled": false,
		"amount": 5900
	},
	"freeSpinTrigger": {
		"index": 2,
		"type": "freeSpinTrigger",
		"totalFs": 10,
		"positions": [
			{
				"reel": 0,
				"row": 1
			},
			{
				"reel": 1,
				"row": 2
			},
			{
				"reel": 2,
				"row": 1
			}
		]
	},
	"updateFreeSpin": {
		"index": 3,
		"type": "updateFreeSpin",
		"amount": 0,
		"total": 10
	},
	"updateGlobalMult": {
		"index": 8,
		"type": "updateGlobalMult",
		"globalMult": 2
	},
	"freeSpinEnd": {
		"index": 38,
		"type": "freeSpinEnd",
		"amount": 1200,
		"winLevel": 4
	},
	"freeSpinRetrigger": {
		"index": 19,
		"type": "freeSpinRetrigger",
		"totalFs": 14,
		"positions": [
			{
				"reel": 0,
				"row": 3
			},
			{
				"reel": 1,
				"row": 1
			},
			{
				"reel": 2,
				"row": 2
			}
		]
	},
	"premiereUpgrade": {
		"index": 20,
		"type": "premiereUpgrade",
		"spinsLeft": 10,
		"globalMult": 3
	},
	"stickyWilds": {
		"index": 37,
		"type": "stickyWilds",
		"newWilds": [
			{
				"reel": 2,
				"row": 3,
				"multiplier": 2
			}
		],
		"totalSticky": 1
	},
	"wincap": {
		"index": 31,
		"type": "wincap",
		"amount": 500000
	}
};
