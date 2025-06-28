require('dotenv').config()
const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express()
const port = process.env.port || 3000

app.use(cors())
app.use(express.json())


const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.pvi1q6h.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    const volunteerCollection = client.db("volunteerdb").collection("vm-need-post");
    const volunteerApplication = client.db("volunteerdb").collection("volunteers-application");

    app.get("/volunteer-apply/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await volunteerCollection.findOne(query);
      res.send(result)
    })

    app.get("/volunteer-need-posts/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await volunteerCollection.findOne(query);
      res.send(result)
    })

    app.get("/all-volunteer-need-posts", async (req, res) => {

      const search = req.query.search || "";
      const query = {
        title: { $regex: search, $options: "i" }
      };

      const cursor = volunteerCollection.find(query)
      const result = await cursor.toArray();
      res.send(result)
    })

    app.get("/volunteer-need-posts", async (req, res) => {
      const now = new Date();
      const result = await volunteerCollection
        .find({ deadline: { $gte: now } })
        .sort({ deadline: 1 })
        .limit(6)
        .toArray();
      res.send(result);
    })

    app.post("/volunteer-need-posts", async (req, res) => {
      const newVmPost = req.body
      newVmPost.deadline = new Date(newVmPost.deadline)
      newVmPost.vmNumber = parseInt(newVmPost.vmNumber)
      const result = await volunteerCollection.insertOne(newVmPost)
      res.send(result)
    })

    app.post("/volunteer-applications", async (req, res) => {
      const newApplication = req.body
      const postID = newApplication.postID;
      newApplication.vmNumber = parseInt(newApplication.vmNumber)
      newApplication.submitDate = new Date();
      const insertResult = await volunteerApplication.insertOne(newApplication);
      const updateResult = await volunteerCollection.updateOne(
        { _id: new ObjectId(postID) },
        { $inc: { vmNumber: -1 } }
      );
      res.send(insertResult, updateResult)
    })

    app.get("/volunteer-applications", async (req, res) => {
      const cursor = volunteerApplication.find()
      const result = await cursor.toArray();
      res.send(result)
    })
    app.get("/volunteer-applications/my-applications/:email", async (req, res) => {
      const email = req.params.email
      const query = { volunteerEmail: email }
      const result = await volunteerApplication.find(query).toArray()
      res.send(result)
    })
    app.get("/volunteer-need-posts/my-posts/:email", async (req, res) => {
      const email = req.params.email
      const query = { orgEmail: email }
      const result = await volunteerCollection.find(query).toArray()
      res.send(result)
    })
    app.put("/volunteer-need-posts/:id", async (req, res) => {
      const id = req.params.id
      const filter = { _id: new ObjectId(id) }
      const options = { upsert: true }
      const updatePost= req.body;
      const updatedDoc = {
        $set: updatePost
      }
      const result = await volunteerCollection.updateOne(filter, updatedDoc, options)
      res.send(result)


    })
    app.delete("/volunteer-need-posts/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await volunteerCollection.deleteOne(query)
      res.send(result)
    })
    app.delete("/volunteer-applications/:id", async(req,res) => {
      const id = req.params.id;
      const query = {_id: new ObjectId(id)};
      const result = await volunteerApplication.deleteOne(query);
      res.send(result)
    })
    
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello I'm Khayrul Islam Bangladesh")
})

app.listen(port, () => {
  console.log("This SErver is running on", port);
})