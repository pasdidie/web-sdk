export default {
	"reveal": {
		"index": 0,
		"type": "reveal",
		"board": [
			[
				{
					"name": "S",
					"scatter": true
				},
				{
					"name": "C",
					"prize": 10
				},
				{
					"name": "L2"
				},
				{
					"name": "H1"
				},
				{
					"name": "H1"
				}
			],
			[
				{
					"name": "H2"
				},
				{
					"name": "S",
					"scatter": true
				},
				{
					"name": "H2"
				},
				{
					"name": "H3"
				},
				{
					"name": "H3"
				}
			],
			[
				{
					"name": "H2"
				},
				{
					"name": "L2"
				},
				{
					"name": "L2"
				},
				{
					"name": "L2"
				},
				{
					"name": "L2"
				}
			]
		],
		"paddingPositions": [
			18,
			17,
			68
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
				"symbol": "L1",
				"kind": 3,
				"win": 200,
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
				"reel": 0,
				"row": 1
			}
		]
	},
	"freeSpinTrigger": {
		"index": 2,
		"type": "freeSpinTrigger",
		"totalFs": 8,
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
		]
	},
	"updateFreeSpin": {
		"index": 3,
		"type": "updateFreeSpin",
		"amount": 0,
		"total": 8
	},
	"updateGlobalMult": {
		"index": 14,
		"type": "updateGlobalMult",
		"globalMult": 2
	},
	"freeSpinEnd": {
		"index": 34,
		"type": "freeSpinEnd",
		"amount": 1200,
		"winLevel": 4
	},
	"freeSpinRetrigger": {
		"index": 37,
		"type": "freeSpinRetrigger",
		"totalFs": 12,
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
				"row": 1
			}
		]
	},
	"wincap": {
		"index": 37,
		"type": "wincap",
		"amount": 500000
	}
};
