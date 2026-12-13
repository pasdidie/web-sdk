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
					"prize": 10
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
		"totalWin": 100,
		"wins": [
			{
				"symbol": "L3",
				"kind": 3,
				"win": 100,
				"positions": [
					{
						"reel": 0,
						"row": 1
					},
					{
						"reel": 1,
						"row": 1
					},
					{
						"reel": 2,
						"row": 1
					}
				],
				"meta": {
					"lineIndex": 1,
					"multiplier": 1,
					"winWithoutMult": 100,
					"globalMult": 1,
					"lineMultiplier": 1
				}
			}
		]
	},
	"setWin": {
		"index": 2,
		"type": "setWin",
		"amount": 100,
		"winLevel": 3
	},
	"pieGag": {
		"index": 1,
		"type": "pieGag",
		"positions": [
			{
				"reel": 0,
				"row": 3
			},
			{
				"reel": 2,
				"row": 3
			}
		]
	},
	"freeSpinTrigger": {
		"index": 2,
		"type": "freeSpinTrigger",
		"totalFs": 10,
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
				"row": 3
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
		"index": 5,
		"type": "updateGlobalMult",
		"globalMult": 2
	},
	"freeSpinEnd": {
		"index": 43,
		"type": "freeSpinEnd",
		"amount": 1300,
		"winLevel": 4
	},
	"freeSpinRetrigger": {
		"index": 23,
		"type": "freeSpinRetrigger",
		"totalFs": 14,
		"positions": [
			{
				"reel": 0,
				"row": 2
			},
			{
				"reel": 1,
				"row": 1
			},
			{
				"reel": 2,
				"row": 3
			}
		]
	},
	"premiereUpgrade": {
		"index": 24,
		"type": "premiereUpgrade",
		"spinsLeft": 8,
		"globalMult": 1
	},
	"stickyWilds": {
		"index": 27,
		"type": "stickyWilds",
		"newWilds": [
			{
				"reel": 0,
				"row": 3,
				"multiplier": 2
			}
		],
		"totalSticky": 1
	},
	"wincap": {
		"index": 53,
		"type": "wincap",
		"amount": 500000
	}
};
